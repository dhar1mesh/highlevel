import express, { Router } from "express";
import { AuditController } from "../controllers/audit.ts";
// import { AuditController } from "../controllers/audit.ts";

export class AuditRouter {
  public router: Router;
  private controller: AuditController;

  constructor() {
    this.router = express.Router();
    this.controller = new AuditController();


    this.router.get("/", this.controller.getAuditLogs);
  }
}