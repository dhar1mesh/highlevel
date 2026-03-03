// src/services/audit.service.ts

import { AuditRepository } from "../repositories/elasticsearch/audit.ts";

export class AuditService {
  private auditRepo = AuditRepository.getInstance();

  async getAuditLogs(filters: {
    eventId?: string;
    userId?: string;
    bookingId?: string;
  }) {
    return this.auditRepo.search(filters);
  }
}