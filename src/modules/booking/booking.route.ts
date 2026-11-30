import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { createBooking, listBookings } from "./booking.controller.js";

export const bookingRoutes = Router();

bookingRoutes.get('/', authenticate, listBookings);
bookingRoutes.post('/', authenticate, createBooking);
