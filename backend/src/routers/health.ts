import express, { Router } from 'express';
import { HealthController } from '../controllers/health.ts';

export class HealthRouter {
  public router: Router;

  constructor() {
    this.router = express.Router();
    this.router.get('/', HealthController.check);
  }
}
