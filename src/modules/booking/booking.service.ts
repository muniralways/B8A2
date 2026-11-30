
import * as bookings from "./booking.repository.js"
import { AppError } from "../../utils/app-error.js";
import type { CreateBookingInput } from "./booking.validation.js";



export const createBooking = async (input: CreateBookingInput , attendeeId: number) => {

    const booking = await bookings.insertBooking(input, attendeeId);
   
    if(booking) return booking
      throw new AppError(400, 'Insufficient available seats for this event');

}