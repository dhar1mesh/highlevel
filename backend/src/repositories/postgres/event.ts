// src/repositories/postgres/event.ts

import PostgresClient from "../../connections/postgres.ts";
import { EventStatus } from "../../enums/booking.ts";
import { Event } from "../../interfaces/event.ts";
import { PoolClient } from "pg";

export class EventRepository {
    private static instance: EventRepository;
    private pool = PostgresClient.getInstance();

    private constructor() { }

    public static getInstance(): EventRepository {
        if (!EventRepository.instance) {
            EventRepository.instance = new EventRepository();
        }
        return EventRepository.instance;
    }


    async save(event: Event): Promise<void> {
        await this.pool.query(
            `
      INSERT INTO events (id, name, capacity, booked_count, status)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id)
      DO UPDATE SET
        name = EXCLUDED.name,
        capacity = EXCLUDED.capacity,
        booked_count = EXCLUDED.booked_count,
        status = EXCLUDED.status,
        updated_at = NOW()
      `,
            [
                event.id,
                event.name,
                event.capacity,
                event.bookedCount,
                event.status,
            ]
        );
    }


    async findById(id: string): Promise<Event | undefined> {
        const result = await this.pool.query(
            `SELECT * FROM events WHERE id = $1`,
            [id]
        );
        if (result.rowCount === 0) return undefined;
        return this.mapRow(result.rows[0]);
    }


    async findAll(): Promise<Event[]> {
        const result = await this.pool.query(`SELECT * FROM events`);
        return result.rows.map(this.mapRow);
    }

    async findByIdForUpdate(
        id: string,
        client: PoolClient
    ): Promise<Event | undefined> {
        const result = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (result.rowCount === 0) return undefined;

        return this.mapRow(result.rows[0]);
    }


    async incrementBookedCount(
        eventId: string,
        numberOfSpots: number,
        eventStatus: EventStatus,
        client: PoolClient
    ): Promise<void> {
        
        await client.query(
            `
      UPDATE events
      SET booked_count = booked_count + $2,
            status = $3,
          updated_at = NOW()
      WHERE id = $1
      `,
            [eventId, numberOfSpots, eventStatus]
        );
    }

    async decrementBookedCount(
        eventId: string,
        numberOfSpots: number,
        client: PoolClient
    ): Promise<void> {
        await client.query(
            `
      UPDATE events
      SET booked_count = booked_count - $2,
      status = $3,
          updated_at = NOW()
      WHERE id = $1 AND booked_count >= $2
      `,
            [eventId, numberOfSpots, EventStatus.ACTIVE]
        );
    }



    async incrementIfCapacityAvailable(
        eventId: string,
        client: PoolClient
    ): Promise<boolean> {
        const result: any = await client.query(
            `
      UPDATE events
      SET booked_count = booked_count + 1,
          updated_at = NOW()
      WHERE id = $1
        AND booked_count < capacity
      RETURNING id
      `,
            [eventId]
        );

        return result.rowCount > 0;
    }


    private mapRow(row: any): Event {
        return {
            id: row.id,
            name: row.name,
            capacity: row.capacity,
            bookedCount: row.booked_count,
            status: row.status,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }
}