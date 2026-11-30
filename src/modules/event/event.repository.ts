import { pool } from '../../config/db.js';
import type { CreateEventInput } from './event.validation.js';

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

export const findAllEvents = async (search?: string): Promise<EventRecord[]> => {
  const { rows } = await pool.query<EventRecord>(
    `SELECT * FROM events
     WHERE $1::text IS NULL
        OR title ILIKE '%' || $1 || '%'
        OR description ILIKE '%' || $1 || '%'
     ORDER BY created_at DESC, id DESC`,
    [search ?? null],
  );
  return rows;
};

export const findEventWithOrganizer = async (
  id: number,
): Promise<EventWithOrganizer | undefined> => {
  const { rows } = await pool.query<EventWithOrganizer>(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id],
  );
  return rows[0];
};

export const createEvent = async (
  input: CreateEventInput,
  organizerId: number,
): Promise<EventRecord> => {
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
    ],
  );

  const [event] = rows;
  if (!event) throw new Error('Failed to create event');
  return event;
};
