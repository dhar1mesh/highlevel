// src/controllers/event.controller.ts
import type { Request, Response, NextFunction } from "express";
import { EventService } from "../services/event.ts";

export class EventController {
    constructor(private service: EventService) { }

    createEvent = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { name, capacity } = req.body;
            if (!name || !capacity) {
                return res.status(400).json({ error: "name and capacity are required" });
            }
            
            const event = await this.service.createEvent(name, capacity);
            return res.status(201).json(event);
        } catch (err: any) {
            return next(err);
        }
    };

    getEvents = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const events = await this.service.getAllEvents();
            return res.json(events);
        } catch (err: any) {
            return next(err);
        }
    };

    getEventById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params as { id: string };
            const event = await this.service.getEventById(id);
            if (!event) return res.status(404).json({ error: "Event not found" });
            return res.json(event);
        } catch (err: any) {
            return next(err);
        }
    };

    updateEvent = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params as { id: string };
            const updates = req.body; // e.g., { name: "New Name", capacity: 50 }

            const updatedEvent = await this.service.updateEvent(id, updates);
            if (!updatedEvent) return res.status(404).json({ error: "Event not found" });
            return res.json(updatedEvent);
        } catch (err: any) {
            return next(err);
        }
    };
}