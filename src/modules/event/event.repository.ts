import { pool } from '../../config/db.js';
import type { CreateEventInput, UpdateEventInput } from './event.validation.js';

export const findAllEvents = async (search?: string) => {
  const { rows } = await pool.query(
    `SELECT * FROM events
     WHERE $1::text IS NULL
        OR title ILIKE '%' || $1 || '%'
        OR description ILIKE '%' || $1 || '%'
     ORDER BY created_at DESC, id DESC`,
    [search ?? null]
  );

  return rows;
};

export const findEventById = async (id: number) => {
  const { rows } = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );

  return rows[0];
};

export const findOrganizer = async (id: number) => {
  const { rows } = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [id]
  );

  return rows[0];
};

export const createEvent = async (input: CreateEventInput, organizerId: number) => {
  const { rows } = await pool.query(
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

  return rows[0];
};

export const countConfirmedTickets = async (eventId: number) => {
  const { rows } = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );

  return Number(rows[0].sold);
};

export const updateEvent = async (id: number, input: UpdateEventInput, sold: number) => {
  const fields: any[] = [];
  const values: any[] = [];
  let i = 1;

  if (input.title !== undefined) {
    fields.push(`title = $${i++}`);
    values.push(input.title);
  }

  if (input.description !== undefined) {
    fields.push(`description = $${i++}`);
    values.push(input.description);
  }

  if (input.category !== undefined) {
    fields.push(`category = $${i++}`);
    values.push(input.category);
  }

  if (input.date !== undefined) {
    fields.push(`date = $${i++}`);
    values.push(input.date);
  }

  if (input.location !== undefined) {
    fields.push(`location = $${i++}`);
    values.push(input.location);
  }

  if (input.price !== undefined) {
    fields.push(`price = $${i++}`);
    values.push(input.price);
  }

  if (input.total_seats !== undefined) {
    fields.push(`total_seats = $${i++}`);
    values.push(input.total_seats);

    fields.push(`available_seats = $${i++}`);
    values.push(input.total_seats - sold);
  }

  values.push(id);

  const { rows } = await pool.query(
    `UPDATE events SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
    values
  );

  return rows[0];
};

export const hasConfirmedBookings = async (eventId: number) => {
  const { rows } = await pool.query(
    `SELECT id FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'
     LIMIT 1`,
    [eventId]
  );

  return rows.length > 0;
};

export const deleteEvent = async (id: number) => {
  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
};
