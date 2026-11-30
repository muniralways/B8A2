import { pool } from '../../config/db.js';
import type { CreateBookingInput } from './booking.validation.js';

export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: 'confirmed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface BookingEvent {
  id: number;
  organizer_id: number;
  date: Date;
  available_seats: number;
  price: string;
}

export const findEventForBooking = async (
  eventId: number,
): Promise<BookingEvent | undefined> => {
  const { rows } = await pool.query<BookingEvent>(
    `SELECT id, organizer_id, date, available_seats, price
     FROM events
     WHERE id = $1`,
    [eventId],
  );
  return rows[0];
};

export const insertBooking = async (
  input: CreateBookingInput,
  attendeeId: number,
): Promise<BookingRecord | undefined> => {
  const { rows } = await pool.query<BookingRecord>(
    `WITH locked_event AS MATERIALIZED (
       SELECT id, organizer_id, date, available_seats, price
       FROM events WHERE id = $1 FOR UPDATE
     ), priced AS MATERIALIZED (
       SELECT id, $3::integer * price AS total_price
       FROM locked_event
       WHERE organizer_id <> $2 AND date > clock_timestamp()
         AND available_seats >= $3::integer
     ), reserved AS (
       UPDATE events e
       SET available_seats = e.available_seats - $3::integer
       FROM priced p WHERE e.id = p.id
       RETURNING e.id, p.total_price
     )
     INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     SELECT id, $2, $3::integer, total_price FROM reserved
     RETURNING *`,
    [input.event_id, attendeeId, input.tickets_booked],
  );
  return rows[0];
};
