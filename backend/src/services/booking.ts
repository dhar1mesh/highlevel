import { v4 as uuidv4 } from "uuid";
import { BookingRepository } from "../repositories/postgres/booking.ts";
import { AuditRepository } from "../repositories/elasticsearch/audit.ts";
import { Booking } from "../interfaces/booking.ts";
import { BookingStatus, EventStatus, OperationOutcome, OperationType } from "../enums/booking.ts";
import { EventService } from "./event.ts";
import { RedisDistributedLock } from "../cache/lock.ts";
import { EVENT_REDIS_LOCK_KEY } from "../constants/constant.ts";
import { User } from "../interfaces/user.ts";
import { UserService } from "./user.ts";
import { HttpError } from "../exceptions/exception.ts";

export class BookingService {
  private bookingRepo: BookingRepository;
  private auditRepo: AuditRepository;
  private eventService: EventService;
  private distributesLock: RedisDistributedLock
  private userService: UserService;

  constructor(
    eventService: EventService | null = null,
    bookingRepo: BookingRepository | null = null,
    auditRepo: AuditRepository | null = null
  ) {
    this.eventService = eventService || new EventService();
    this.bookingRepo = bookingRepo || BookingRepository.getInstance();
    this.auditRepo = auditRepo || AuditRepository.getInstance();
    this.distributesLock = RedisDistributedLock.getInstance();
    this.userService = new UserService();
  }

  async bookSpotWithLock(userId: string, eventId: string, numberOfSpots: number = 1): Promise<Booking> {
    const client = await this.bookingRepo.getClient();
    const lockKey = EVENT_REDIS_LOCK_KEY.replace("%s", eventId);
    const lockValue = await this.distributesLock.acquireWithRetry(lockKey, 5000);
    if (!lockValue) {
      throw new Error("Another booking in progress. Please retry.");
    }
    try {
      const user = await this.userService.get(userId);
      if (!user) {
        throw new Error("User not found");
      }
      await client.query("BEGIN");
      const event = await this.eventService.getEventByIdForUpdate(eventId, client);
      if (!event) throw new HttpError(404, "Event not found");
      if (event.bookedCount + numberOfSpots > event.capacity) {
        throw new HttpError(400, "Not enough spots available");
      }
      const eventStatus = event.bookedCount + numberOfSpots == event.capacity ? EventStatus.FULL : EventStatus.ACTIVE;
      const booking: Booking = {
        id: uuidv4(),
        userId,
        eventId,
        status: BookingStatus.ACTIVE,
        numberOfSpots,
        cancelledSpots: 0,
      };

      await this.bookingRepo.saveWithClient(booking, client);
      await this.eventService.incrementBookedCountWithClient(eventId, numberOfSpots, eventStatus, client);

      await client.query("COMMIT");

      this.auditRepo.save({
        id: uuidv4(),
        operation: OperationType.BOOK,
        eventId,
        bookingId: booking.id,
        userId,
        outcome: OperationOutcome.SUCCESS,
        timestamp: new Date(),
        numberOfSpots: booking.numberOfSpots,
        numberOfSpotsCancelled: booking.cancelledSpots,
      });

      return booking;

    } catch (err: any) {
      await client.query("ROLLBACK");
      this.auditRepo.save({
        id: uuidv4(),
        operation: OperationType.BOOK,
        eventId,
        bookingId: null,
        userId,
        outcome: OperationOutcome.FAILURE,
        reason: err.message || "Unknown error",
        timestamp: new Date(),
      });
      throw err;
    } finally {
      client.release();
      await this.distributesLock.release(lockKey, lockValue);
    }
  }


  async cancelBookingWithLock(bookingId: string, numberOfSpotsToCancel?: number): Promise<Booking> {
    const client = await this.bookingRepo.getClient();
    let lockKey: string | null = null;
    let lockValue: string | null = null;
    let eventId: string | null = null;
    let userId: string | null = null;
    try {
      await client.query("BEGIN");
      const booking = await this.bookingRepo.findByIdForUpdate(
        bookingId,
        client
      );

      if (!booking) {
        throw new Error("Booking not found");
      }
      userId = booking.userId;
      eventId = booking.eventId;
      lockKey = EVENT_REDIS_LOCK_KEY.replace("%s", eventId);
      lockValue = await this.distributesLock.acquireWithRetry(lockKey, 5000);
      if (!lockValue) {
        throw new Error("Another booking in progress. Please retry.");
      }
      if (booking.status === BookingStatus.CANCELLED) {
        throw new Error("Booking already cancelled");
      }
      const activeSpots = (booking.numberOfSpots!) - (booking.cancelledSpots!);
      if (numberOfSpotsToCancel === undefined) {
        numberOfSpotsToCancel = activeSpots;
      }
      if (activeSpots < numberOfSpotsToCancel) {
        throw new HttpError(400, `Cannot cancel ${numberOfSpotsToCancel} spot(s); only ${activeSpots} active`);
      }

      const newCancelled = (booking.cancelledSpots || 0) + numberOfSpotsToCancel;
      const finalStatus =
        newCancelled >= (booking.numberOfSpots || 0)
          ? BookingStatus.CANCELLED
          : BookingStatus.ACTIVE;

      const event = await this.eventService.getEventByIdForUpdate(
        booking.eventId,
        client
      );

      if (!event) {
        throw new HttpError(404, "Event not found");
      }

      await this.bookingRepo.updateWithClient(
        booking.id,
        {
          status: finalStatus,
          cancelledSpots: newCancelled,
        },
        client
      );

      await this.eventService.decrementBookedCountWithClient(
        booking.eventId,
        numberOfSpotsToCancel,
        client
      );

      await client.query("COMMIT");
      this.auditRepo.save({
        id: uuidv4(),
        operation: OperationType.CANCEL,
        eventId: eventId,
        bookingId: booking.id,
        userId: booking.userId,
        outcome: OperationOutcome.SUCCESS,
        timestamp: new Date(),
        numberOfSpots: booking.numberOfSpots,
        numberOfSpotsCancelled: numberOfSpotsToCancel,

      });

      return {
        ...booking,
        status: finalStatus,
        cancelledSpots: newCancelled,
      };

    } catch (err: any) {
      await client.query("ROLLBACK");
      this.auditRepo.save({
        id: uuidv4(),
        operation: OperationType.CANCEL,
        eventId: eventId,
        bookingId: bookingId,
        userId: userId,
        outcome: OperationOutcome.FAILURE,
        reason: err.message || "Unknown error",
        timestamp: new Date(),
      });

      throw err;
    } finally {
      client.release();
      if (lockKey && lockValue) await this.distributesLock.release(lockKey, lockValue);
    }
  }

  async getActiveBookingsByEvent(eventId: string): Promise<Booking[]> {
    const event = await this.eventService.getEventById(eventId);
    if (!event) throw new HttpError(404, "Event not found");
    return await this.bookingRepo.findActiveByEventId(eventId);
  }

  async getAllBookingsByEvent(eventId: string): Promise<Booking[]> {
    const event = await this.eventService.getEventById(eventId);
    if (!event) throw new HttpError(404, "Event not found");

    return await this.bookingRepo.findByEventId(eventId);
  }

  async getBookingById(bookingId: string): Promise<Booking> {
    const booking = await this.bookingRepo.findById(bookingId);
    if (!booking) {
      const error = new HttpError(404, "Booking not found");
      throw error;
    }
    return booking;
  }
}