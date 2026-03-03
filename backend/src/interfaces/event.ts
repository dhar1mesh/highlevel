import { BookingStatus } from "../enums/booking.ts";

export interface Event {
  id: string;
  name: string;
  capacity: number;
  bookedCount: number;
  status: BookingStatus;
  createdAt?: Date;
  updatedAt?: Date;
}
