import PostgresClient from "../../connections/postgres.ts";
import { createEventsTable } from "./event.ts";
import { createUsersTable } from "./user.ts";

export async function createBookingsTable() {
  const pool = PostgresClient.getInstance();
  // make sure the other tables exist first so that running this helper alone
  // (e.g. during a partial setup) won't trigger "relation \"events\" does not exist".

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY,
        
        user_id UUID NOT NULL,
        event_id UUID NOT NULL,

        status VARCHAR(50) NOT NULL,
        number_of_spots INTEGER DEFAULT 1,
        cancelled_spots INTEGER DEFAULT 0,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),

        CONSTRAINT fk_booking_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_booking_event
          FOREIGN KEY (event_id)
          REFERENCES events(id)
          ON DELETE CASCADE
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_event_id
      ON bookings(event_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_user_id
      ON bookings(user_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_status
      ON bookings(status);
    `);

    console.log("Bookings table ready with foreign keys and indexes");
  } catch (err) {
    console.error("Error creating bookings table:", err);
    
  }
}