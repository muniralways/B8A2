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

export interface BookingListRow extends BookingRecord {
  event_title: string;
  event_date: Date;
  event_location: string;
}

export const findBookingsByAttendee = async (attendeeId: number) => {
  const { rows } = await pool.query<BookingListRow>(
    `SELECT b.*, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId]
  );

  return rows;
};

export interface BookingCancelRow extends BookingRecord {
  event_date: Date;
}

export const findBookingForCancel = async (id: number) => {
  const { rows } = await pool.query<BookingCancelRow>(
    `SELECT b.*, e.date AS event_date
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.id = $1`,
    [id]
  );

  return rows[0];
};

export const cancelBooking = async (id: number, tickets: number, eventId: number) => {
  const { rows } = await pool.query<BookingRecord>(
    `WITH cancelled AS (
       UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *
     ), seats AS (
       UPDATE events
       SET available_seats = available_seats + $2
       WHERE id = $3
     )
     SELECT * FROM cancelled`,
    [id, tickets, eventId]
  );

  return rows[0];
};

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
