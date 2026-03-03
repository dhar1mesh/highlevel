// src/repositories/postgres/user.ts
import type { User } from "../../interfaces/user.ts";
import PostgresClient from "../../connections/postgres.ts";

export class UserRepository {
  private static instance: UserRepository;
  private pool = PostgresClient.getInstance();

  private constructor() {}

  public static getInstance(): UserRepository {
    if (!UserRepository.instance) {
      UserRepository.instance = new UserRepository();
    }
    return UserRepository.instance;
  }

  async save(user: User): Promise<User> {
    try {
      const result = await this.pool.query(
        `
        INSERT INTO users (id, name, mobile)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [user.id, user.name, user.mobile]
      );

      return this.mapRow(result.rows[0]);

    } catch (err: any) {

      console.error("Error saving user:", err);
      throw err;
    }
  }

  async findById(id: string): Promise<User | undefined> {
    const result = await this.pool.query(
      `SELECT * FROM users WHERE id = $1`,
      [id]
    );

    if (result.rowCount === 0) return undefined;

    return this.mapRow(result.rows[0]);
  }

  async findByMobile(mobile: string): Promise<User | undefined> {
    const result = await this.pool.query(
      `SELECT * FROM users WHERE mobile = $1`,
      [mobile]
    );

    if (result.rowCount === 0) return undefined;

    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: any): User {
    return {
      id: row.id,
      name: row.name,
      mobile: row.mobile,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}