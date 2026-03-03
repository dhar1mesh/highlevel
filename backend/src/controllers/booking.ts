import type { Request, Response, NextFunction } from "express";
import { BookingService } from "../services/booking.ts";

export class BookingController {
  private service: BookingService;

  constructor() {
    this.service = new BookingService();
  }

  bookSpot = async (req: Request, res: Response, next: NextFunction) => {
    try {
      let { userId, eventId, numberOfSpots } = req.body;
      if (!userId || !eventId) return res.status(400).json({ error: "userId and eventId required" });
      if (numberOfSpots <= 0) return res.status(400).json({ error: "numberOfSpots must be a positive number" });
      numberOfSpots = numberOfSpots || 1;
      const booking = await this.service.bookSpotWithLock(userId, eventId, numberOfSpots);
      return res.status(201).json(booking);
    } catch (err: any) {
      return next(err);
    }
  };

  cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookingId } = req.params as { bookingId: string };
      let { numberOfSpots } = req.body || {} as { numberOfSpots?: number };

      if (!bookingId) return res.status(400).json({ error: "bookingId required" });
      // default to cancelling a single spot if none provided
      numberOfSpots = numberOfSpots;
      if (numberOfSpots <= 0) {
        return res
          .status(400)
          .json({ error: "numberOfSpots must be a positive number" });
      }

      const booking = await this.service.cancelBookingWithLock(
        bookingId,
        numberOfSpots
      );
      return res.json({ message: "Booking cancelled", booking });
    } catch (err: any) {
      return next(err);
    }
  };

  getActiveBookingsByEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { eventId } = req.params as { eventId: string };
      if (!eventId) return res.status(400).json({ error: "eventId required" });

      const bookings = await this.service.getActiveBookingsByEvent(eventId);
      return res.json(bookings);
    } catch (err: any) {
      return next(err);
    }
  };

  getAllBookingsByEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { eventId } = req.params as { eventId: string };
      if (!eventId) return res.status(400).json({ error: "eventId required" });

      const bookings = await this.service.getAllBookingsByEvent(eventId);
      return res.json(bookings);
    } catch (err: any) {
      return next(err);
    }
  };

  getBookingById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { bookingId } = req.params as { bookingId: string };
      if (!bookingId) return res.status(400).json({ error: "bookingId required" });

      const booking = await this.service.getBookingById(bookingId);
      return res.json(booking);
    } catch (err: any) {
      return next(err);
    }
  };
}