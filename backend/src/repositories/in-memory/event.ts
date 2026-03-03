// src/repositories/in-memory/event.repository.ts
import { Event } from "../../interfaces/event.ts";

export class EventRepository {
  private static instance: EventRepository;
  private events: Map<string, Event> = new Map();

  // Private constructor ensures no one can call "new EventRepository()"
  private constructor() {}

  // Public method to get the singleton instance
  public static getInstance(): EventRepository {
    if (!EventRepository.instance) {
      EventRepository.instance = new EventRepository();
    }
    return EventRepository.instance;
  }

  async save(event: Event) {
    this.events.set(event.id, event);
  }

  async findById(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async findAll(): Promise<Event[]> {
    return Array.from(this.events.values());
  }
}