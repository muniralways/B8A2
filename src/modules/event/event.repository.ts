import { pool } from '../../config/db.js';
import type { CreateEventInput, UpdateEventInput } from './event.validation.js';

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
  organizer_name: string;
  organizer_email: string;
}

export const findAllEvents = async (search?: string) => {
  const { rows } = await pool.query<EventRecord>(
    `SELECT * FROM events
     WHERE $1::text IS NULL
        OR title ILIKE '%' || $1 || '%'
        OR description ILIKE '%' || $1 || '%'
     ORDER BY created_at DESC, id DESC`,
    [search ?? null]
  );

  return rows;
};

export const findEventWithOrganizer = async (id: number) => {
  const { rows } = await pool.query<EventWithOrganizer>(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );

  return rows[0];
};

export const findEventById = async (id: number) => {
  const { rows } = await pool.query<EventRecord>(
    'SELECT * FROM events WHERE id = $1',
    [id]
  );

  return rows[0];
};

export const countConfirmedTickets = async (eventId: number) => {
  const { rows } = await pool.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return rows[0]?.sold ?? 0;
};

export const createEvent = async (input: CreateEventInput, organizerId: number) => {
  const { rows } = await pool.query<EventRecord>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ]
  );

  const event = rows[0];
  if (!event) throw new Error('Failed to create event');

  return event;
};

export const hasConfirmedBookings = async (eventId: number) => {
  const { rows } = await pool.query(
    `SELECT 1 FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'
     LIMIT 1`,
    [eventId]
  );

  return rows.length > 0;
};

export const deleteEvent = async (id: number) => {
  await pool.query('DELETE FROM events WHERE id = $1', [id]);
};

export const updateEvent = async (
  id: number,
  input: UpdateEventInput,
  sold: number
) => {
  const fields: string[] = [];
  const values: unknown[] = [];
  let n = 1;

  if (input.title !== undefined) {
    fields.push(`title = $${n++}`);
    values.push(input.title);
  }

  if (input.description !== undefined) {
    fields.push(`description = $${n++}`);
    values.push(input.description);
  }

  if (input.category !== undefined) {
    fields.push(`category = $${n++}`);
    values.push(input.category);
  }

  if (input.date !== undefined) {
    fields.push(`date = $${n++}`);
    values.push(input.date);
  }

  if (input.location !== undefined) {
    fields.push(`location = $${n++}`);
    values.push(input.location);
  }

  if (input.price !== undefined) {
    fields.push(`price = $${n++}`);
    values.push(input.price);
  }

  if (input.total_seats !== undefined) {
    fields.push(`total_seats = $${n++}`);
    values.push(input.total_seats);

    fields.push(`available_seats = $${n++}`);
    values.push(input.total_seats - sold);
  }

  values.push(id);

  const { rows } = await pool.query<EventRecord>(
    `UPDATE events SET ${fields.join(', ')} WHERE id = $${n} RETURNING *`,
    values
  );

  const event = rows[0];
  if (!event) throw new Error('Failed to update event');

  return event;
};
