import { Booking } from "../../interfaces/booking.ts";
import { BookingStatus } from "../../enums/booking.ts";
import PostgresClient from "../../connections/postgres.ts";
import { PoolClient } from "pg";

export class BookingRepository {
    private static instance: BookingRepository;
    private pool = PostgresClient.getInstance();

    private constructor() { }

    public static getInstance(): BookingRepository {
        if (!BookingRepository.instance) {
            BookingRepository.instance = new BookingRepository();
        }
        return BookingRepository.instance;
    }


    async getClient(): Promise<PoolClient> {
        return await this.pool.connect();
    }


    async saveWithClient(
        booking: Booking,
        client: PoolClient
    ): Promise<void> {
        await client.query(
            `
    INSERT INTO bookings 
      (id, user_id, event_id, status, number_of_spots, cancelled_spots, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
    `,
            [
                booking.id,
                booking.userId,
                booking.eventId,
                booking.status,
                booking.numberOfSpots || 0,
                booking.cancelledSpots || 0,
            ]
        );
    }



    async findByIdForUpdate(
        id: string,
        client: PoolClient
    ): Promise<Booking | undefined> {
        const result = await client.query(
            `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (result.rowCount === 0) return undefined;

        return this.mapRowToBooking(result.rows[0]);
    }


    async updateWithClient(
        id: string,
        updates: Partial<Booking>,
        client: PoolClient
    ): Promise<Booking | undefined> {
        // build dynamic SET clause
        const setClauses: string[] = [];
        const values: any[] = [];
        let idx = 1;

        if (updates.status !== undefined) {
            setClauses.push(`status = $${idx++}`);
            values.push(updates.status);
        }
        if (updates.numberOfSpots !== undefined) {
            setClauses.push(`number_of_spots = $${idx++}`);
            values.push(updates.numberOfSpots);
        }
        if (updates.cancelledSpots !== undefined) {
            setClauses.push(`cancelled_spots = $${idx++}`);
            values.push(updates.cancelledSpots);
        }

        if (setClauses.length === 0) {
            // nothing to update
            return this.findById(id);
        }

        const query = `
        UPDATE bookings
        SET ${setClauses.join(", ")},
            updated_at = NOW()
        WHERE id = $${idx}
        RETURNING *
      `;

        values.push(id);
        const result = await client.query(query, values);
        if (result.rowCount === 0) return undefined;
        return this.mapRowToBooking(result.rows[0]);
    }



    async save(booking: Booking): Promise<void> {
        const client = await this.pool.connect();
        try {
            await client.query(
                `
        INSERT INTO bookings (id, user_id, event_id, status, number_of_spots, cancelled_spots)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
                [
                    booking.id,
                    booking.userId,
                    booking.eventId,
                    booking.status,
                    booking.numberOfSpots || 0,
                    booking.cancelledSpots || 0,
                ]
            );
        } catch (err) {
            console.error("Error saving booking:", err);
            throw err;
        } finally {
            client.release();
        }
    }

    async findById(id: string): Promise<Booking | undefined> {
        try {
            const result = await this.pool.query(
                `SELECT * FROM bookings WHERE id = $1`,
                [id]
            );

            if (result.rowCount === 0) return undefined;

            return this.mapRowToBooking(result.rows[0]);
        } catch (err) {
            console.error("Error finding booking:", err);
            throw err;
        }
    }

    async findByEventId(eventId: string): Promise<Booking[]> {
        try {
            const result = await this.pool.query(
                `SELECT * FROM bookings WHERE event_id = $1`,
                [eventId]
            );

            return result.rows.map((row) => this.mapRowToBooking(row));
        } catch (err) {
            console.error("Error finding bookings by event:", err);
            throw err;
        }
    }

    async findActiveByEventId(eventId: string): Promise<Booking[]> {
        try {
            const result = await this.pool.query(
                `
        SELECT * FROM bookings
        WHERE event_id = $1 AND status = $2
        `,
                [eventId, BookingStatus.ACTIVE]
            );

            return result.rows.map((row) => this.mapRowToBooking(row));
        } catch (err) {
            console.error("Error finding active bookings:", err);
            throw err;
        }
    }

    async update(
        id: string,
        updates: Partial<Booking>
    ): Promise<Booking | undefined> {
        try {
            if (!updates.status) return this.findById(id);

            const result = await this.pool.query(
                `
        UPDATE bookings
        SET status = $1,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
        `,
                [updates.status, id]
            );

            if (result.rowCount === 0) return undefined;

            return this.mapRowToBooking(result.rows[0]);
        } catch (err) {
            console.error("Error updating booking:", err);
            throw err;
        }
    }

    private mapRowToBooking(row: any): Booking {
        return {
            id: row.id,
            userId: row.user_id,
            eventId: row.event_id,
            status: row.status as BookingStatus,
            numberOfSpots: row.number_of_spots,
            cancelledSpots: row.cancelled_spots,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }
}