import express, { Router } from "express";
import { BookingController } from "../controllers/booking.ts";

export class BookingRouter {
    public router: Router;
    private controller: BookingController;

    constructor() {
        this.router = express.Router();
        this.controller = new BookingController();

        this.router.post("/", this.controller.bookSpot); // book spot
        // body may include { numberOfSpots: n } to cancel n spots (defaults to 1)
        this.router.put("/cancel/:bookingId", this.controller.cancelBooking);
        this.router.get(
            "/event/:eventId",
            this.controller.getActiveBookingsByEvent
        );
        this.router.get("/:bookingId", this.controller.getBookingById);

    }
}