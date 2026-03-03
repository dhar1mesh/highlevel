// src/repositories/in-memory/audit.repository.ts
import { AuditLog } from "../../interfaces/audit.ts";

export class AuditRepository {
    private static instance: AuditRepository;
    private logs: AuditLog[] = [];
    private constructor() {

    }
  // Get the singleton instance
  public static getInstance(): AuditRepository {
    if (!AuditRepository.instance) {
      AuditRepository.instance = new AuditRepository();
    }
    return AuditRepository.instance;
  }
  

  async save(log: AuditLog) {
    this.logs.push(log);
  }
}