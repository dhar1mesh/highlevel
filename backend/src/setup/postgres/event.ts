import PostgresClient from "../../connections/postgres.ts";

export async function createEventsTable() {
  const pool = PostgresClient.getInstance();
  try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        capacity INT NOT NULL,
        booked_count INT DEFAULT 0,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log("Events table ready");
  } catch (err) {
    console.error("Error creating events table:", err);
    
  }
}