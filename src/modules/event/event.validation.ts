import { z } from 'zod';
import { idParams, positiveInteger } from '../../utils/validations.js';

const eventDate = z
  .string()
  .trim()
  .min(1, 'Must not be empty')
  .pipe(z.coerce.date());

const eventPrice = z.number().min(0, 'Must not be negative');

const createEventBody = z.object({
  title: z.string().trim().min(1, 'Must not be empty'),
  description: z.string().trim().min(1, 'Must not be empty'),
  category: z.string().trim().min(1, 'Must not be empty'),
  date: eventDate,
  location: z.string().trim().min(1, 'Must not be empty'),
  total_seats: positiveInteger,
  price: eventPrice,
});

const updateEventBody = z.object({
  title: z.string().trim().min(1, 'Must not be empty').optional(),
  description: z.string().trim().min(1, 'Must not be empty').optional(),
  category: z.string().trim().min(1, 'Must not be empty').optional(),
  date: eventDate.optional(),
  location: z.string().trim().min(1, 'Must not be empty').optional(),
  total_seats: positiveInteger.optional(),
  price: eventPrice.optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field is required',
});

export const createEventRequest = z.object({ body: createEventBody });
export const eventIdRequest = z.object({ params: idParams });

export const updateEventRequest = z.object({
  params: idParams,
  body: updateEventBody,
});

export type CreateEventInput = z.output<typeof createEventBody>;
export type UpdateEventInput = z.output<typeof updateEventBody>;
