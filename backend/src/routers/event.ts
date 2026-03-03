// src/routers/event.router.ts
import express, { Router } from "express";
import { EventController } from "../controllers/event.ts";
import { EventService } from "../services/event.ts";

export class EventRouter {
    public router: Router;
    private controller: EventController;

    constructor() {
        const service = new EventService();
        this.controller = new EventController(service);
        this.router = express.Router();

        this.router.post("/", this.controller.createEvent);       
        this.router.get("/", this.controller.getEvents);          
        this.router.get("/:id", this.controller.getEventById);    
        this.router.put("/:id", this.controller.updateEvent);     
    }
}