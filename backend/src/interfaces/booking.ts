// src/interfaces/event.interface.ts
import { BookingStatus} from "../enums/booking.ts";

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  status: BookingStatus;
  numberOfSpots?: number;
  cancelledSpots?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

