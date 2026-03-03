import type { Request, Response, NextFunction } from 'express';
import { Pool } from 'pg';
import { RedisSingleton } from '../connections/redis.ts';
import ElasticsearchClient from '../connections/elasticsearch.ts';


const pgPool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: Number(process.env.PG_PORT) || 5432,
  user: process.env.PG_USER || 'admin',
  password: process.env.PG_PASSWORD || 'admin',
  database: process.env.PG_DB || 'postgres',
});

const esClient = ElasticsearchClient.getInstance();

export class HealthController {
  static check = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const results: Record<string, string> = {};

      // Redis
      try {
        const redis = RedisSingleton.getInstance();
        const pong = await redis.ping();
        results.redis = pong === 'PONG' ? 'UP' : 'DOWN';
      } catch (err) {
        results.redis = 'DOWN';
      }

      // PostgreSQL
      try {
        const client = await pgPool.connect();
        await client.query('SELECT 1');
        client.release();
        results.postgres = 'UP';
      } catch (err) {
        results.postgres = 'DOWN';
      }

      // Elasticsearch
      try {
        const health = await esClient.cluster.health();
        results.elasticsearch =
          health.status === 'green' || health.status === 'yellow'
            ? 'UP'
            : 'DOWN';
      } catch (err) {
        results.elasticsearch = 'DOWN';
      }

      return res.json({ status: 'UP', details: results });
    } catch (err) {
      return next(err);
    }
  };
}