// src/clients/postgres.ts
import { Pool } from "pg";

class PostgresClient {
  private static instance: Pool;

  private constructor() {}

  public static getInstance(): Pool {
    if (!PostgresClient.instance) {
      PostgresClient.instance = new Pool({
        user: "admin",
        host: "localhost", // if connecting from container: use 'postgres'
        database: "postgres",
        password: "admin",
        port: 5432,
      });

      PostgresClient.instance.on("error", (err) => {
        console.error("Unexpected PostgreSQL error", err);
        process.exit(-1);
      });

      console.log("PostgreSQL connected");
    }

    return PostgresClient.instance;
  }
}

export default PostgresClient;