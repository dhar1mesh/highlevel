import { Request, Response } from "express";
import { AuditRepository } from "../repositories/elasticsearch/audit.ts";

export class AuditController {
  private auditRepo: AuditRepository;

  constructor() {
    this.auditRepo = AuditRepository.getInstance();
  }

  public getAuditLogs = async (req: Request, res: Response) => {
    try {
      const { eventId, userId, bookingId, limit, offset } = req.query || {};

      const logs = await this.auditRepo.search({
        eventId: eventId as string | undefined,
        userId: userId as string | undefined,
        bookingId: bookingId as string | undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });

      return res.status(200).json({
        success: true,
        data: logs,
      });

    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch audit logs",
      });
    }
  };
}