import { BookingStatus } from "../../enums/booking.ts";
import { Booking } from "../../interfaces/booking.ts";

export class BookingRepository {
  private static instance: BookingRepository;
  private bookings: Map<string, Booking> = new Map();

  private constructor() {}

  public static getInstance(): BookingRepository {
    if (!BookingRepository.instance) {
      BookingRepository.instance = new BookingRepository();
    }
    return BookingRepository.instance;
  }

  async save(booking: Booking) {
    this.bookings.set(booking.id, booking);
  }

  async findById(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async findByEventId(eventId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(b => b.eventId === eventId);
  }

  async update(id: string, updates: Partial<Booking>): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;

    const updatedBooking = { ...booking, ...updates };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async findActiveByEventId(eventId: string): Promise<Booking[]> {
  return Array.from(this.bookings.values()).filter(
    b => b.eventId === eventId && b.status === BookingStatus.ACTIVE
  );
}
}