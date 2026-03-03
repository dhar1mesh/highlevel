// src/repositories/elasticsearch/audit.repository.ts

import { AuditLog } from "../../interfaces/audit.ts";
import ElasticsearchClient from "../../connections/elasticsearch.ts";

export class AuditRepository {
  private static instance: AuditRepository;
  private client;
  private bookingAuditIndex = "booking_audit";
  private constructor() {
    this.client = ElasticsearchClient.getInstance();
  }

  public static getInstance(): AuditRepository {
    if (!AuditRepository.instance) {
      AuditRepository.instance = new AuditRepository();
    }
    return AuditRepository.instance;
  }

  async save(log: AuditLog): Promise<void> {
    try {
      await this.client.index({
        index: this.bookingAuditIndex,
        id: log.id,
        document: {
          action: log.operation,
          entityType: "BOOKING",
          bookingId: log.bookingId,
          userId: log.userId,
          eventId: log.eventId,
          outcome: log.outcome,
          reason: log.reason || null,
          timestamp: log.timestamp,
        },
      });

      console.log("Audit log indexed:", log.id);
    } catch (err) {
      console.error("Failed to index audit log:", err);
      throw err;
    }
  }


  async search(filters: {
    eventId?: string;
    userId?: string;
    bookingId?: string;
    limit?: number;
    offset?: number;
  }): Promise<AuditLog[]> {

    const {
      eventId,
      userId,
      bookingId,
      limit = 10,
      offset = 0,
    } = filters;

    const must: any[] = [];

    if (eventId) must.push({ term: { eventId } });
    if (userId) must.push({ term: { userId } });
    if (bookingId) must.push({ term: { bookingId } });

    const response = await this.client.search({
      index: this.bookingAuditIndex,
      from: offset,     
      size: limit,     
      sort: [{ timestamp: "desc" }],
      query: {
        bool: {
          must,
        },
      },
    });

    return response.hits.hits.map(
      (hit: any) => hit._source as AuditLog
    );
  }
  
}
