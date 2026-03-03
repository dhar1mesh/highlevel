import { OperationOutcome, OperationType } from "../enums/booking.ts";

export interface AuditLog {
  id: string;
  operation: OperationType;
  eventId?: string | null;
  bookingId: string | null;
  userId?: string | null;
  outcome: OperationOutcome;
  numberOfSpots?: number;
  numberOfSpotsCancelled?: number;
  reason?: string;
  timestamp: Date;
}