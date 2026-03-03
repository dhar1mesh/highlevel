// src/setup/postgres/users.ts
import PostgresClient from "../../connections/postgres.ts";

export async function createUsersTable() {
  const pool = PostgresClient.getInstance();

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        mobile VARCHAR(20) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_mobile 
      ON users(mobile);
    `);

    console.log("Users table ready");
  } catch (err) {
    console.error("Error creating users table:", err);
    throw err;
  }
}