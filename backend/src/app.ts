import express from 'express';
import type { Express, Request, Response, NextFunction } from 'express';
import { UserRouter } from './routers/user.ts';
import { HealthRouter } from './routers/health.ts';
import { BookingRouter } from './routers/booking.ts';
import { EventRouter } from './routers/event.ts';
import cors from "cors";
import { AuditRouter } from './routers/audit.ts';

export default class App {
  public app: Express;
  public port: number;

  constructor() {
    this.app = express();
    this.port = 3000;
    this.app.use(cors());
    this.app.use(express.json());
    this.registerRoutes();
    this.registerErrorHandler();
  }

  registerRoutes() {
    this.app.use('/user', new UserRouter().router);
    this.app.use('/health', new HealthRouter().router);
    this.app.use("/booking", new BookingRouter().router);
    this.app.use("/event", new EventRouter().router);
    this.app.use("/audit", new AuditRouter().router);
    
  }

  
  registerErrorHandler() {
    this.app.use((err: any, req: Request, res: Response, next: NextFunction) => {
      console.error(err);
      const status = err.status || 500;
      res.status(status).json({ error: err.message || 'Internal Server Error' });
    });
  }


  start() {
    this.app.listen(this.port, () => {
      console.log(`Server running on http://localhost:${this.port}`);
    });
  }
}
