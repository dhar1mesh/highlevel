export type BookingStatus = 'ACTIVE' | 'CANCELLED';
export type EventStatus = 'ACTIVE' | 'FULL' | 'CANCELLED' | string;
export type OperationType = 'BOOK' | 'CANCEL' | string;
export type OperationOutcome = 'SUCCESS' | 'FAILURE' | string;

export interface User {
  id: string;
  name: string;
  mobile: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Event {
  id: string;
  name: string;
  capacity: number;
  bookedCount: number;
  status: EventStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  status: BookingStatus;
  numberOfSpots?: number;
  cancelledSpots?: number;
  createdAt?: string;
  updatedAt?: string;
}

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
  timestamp: string;
}

export interface AuditResponse {
  success: boolean;
  data?: AuditLog[];
  message?: string;
}
