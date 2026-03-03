// src/services/event.service.ts

import { v4 as uuidv4 } from "uuid";
import { Event } from "../interfaces/event.ts";
import { EventRepository } from "../repositories/postgres/event.ts";
import { BookingStatus, EventStatus } from "../enums/booking.ts";
import { PoolClient } from "pg";
import { HttpError } from "../exceptions/exception.ts";

export class EventService {
    private eventRepo: EventRepository;

    constructor(eventRepo: EventRepository | null = null) {
        this.eventRepo = eventRepo || EventRepository.getInstance();
    }

    async createEvent(name: string, capacity: number): Promise<Event> {
        if (capacity <= 0) throw new HttpError(400, "Capacity must be greater than 0");

        const event: Event = {
            id: uuidv4(),
            name,
            capacity,
            bookedCount: 0,
            status: BookingStatus.ACTIVE,
        };

        await this.eventRepo.save(event);
        return event;
    }

    async getAllEvents(): Promise<Event[]> {
        return this.eventRepo.findAll();
    }

    async getEventById(id: string): Promise<Event | undefined> {
        return this.eventRepo.findById(id);
    }

    async updateEvent(
        id: string,
        updates: Partial<Omit<Event, "id">>
    ): Promise<Event | undefined> {
        const event = await this.eventRepo.findById(id);
        if (!event) return undefined;
        if(updates.status && updates.status === BookingStatus.CANCELLED ) {
            if (event.bookedCount > 0) {
                throw new HttpError(400, "Cannot cancel event with active bookings");
            }
        }
        const updated: Event = {
            ...event,
            ...updates,
        };

        await this.eventRepo.save(updated);
        return updated;
    }

    async getEventByIdForUpdate(
        id: string,
        client: PoolClient
    ): Promise<Event | undefined> {
        return await this.eventRepo.findByIdForUpdate(id, client);
    }

    async incrementBookedCountWithClient(
        eventId: string,
        numberOfSpots: number,
        eventStatus: EventStatus,
        client: PoolClient
    ): Promise<void> {
        await this.eventRepo.incrementBookedCount(eventId, numberOfSpots, eventStatus, client);
    }

    async decrementBookedCountWithClient(
        eventId: string,
        numberOfSpots: number,
        client: PoolClient
    ): Promise<void> {
        await this.eventRepo.decrementBookedCount(eventId, numberOfSpots, client);
    }
}