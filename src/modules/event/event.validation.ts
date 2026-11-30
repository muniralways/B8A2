import { z } from "zod";
import { idParams, positiveInteger } from "../../utils/validations.js";

const createEventBody = z.object({
  title: z.string().trim().min(1, "Must not be empty"),
  description: z.string().trim().min(1, "Must not be empty"),
  category: z.string().trim().min(1, "Must not be empty"),
  date: z.coerce.date(),
  location: z.string().trim().min(1, "Must not be empty"),
  total_seats: positiveInteger,
  price: z.coerce.number().min(0, "Must not be negative"),
});

export const createEventRequest = z.object({
  body: createEventBody,
});

export const eventIdRequest = z.object({
  params: idParams,
});

export type CreateEventInput = z.output<typeof createEventBody>;
