import * as events from './event.repository.js';
import type { CreateEventInput } from './event.validation.js';

export const listEvents = async (search?: string) => {
  return events.findAllEvents(search);
};

export const createEvent = async (input: CreateEventInput, organizerId: number) => {
  return events.createEvent(input, organizerId);
};
