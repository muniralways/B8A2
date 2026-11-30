import * as events from './event.repository.js';
import { AppError } from '../../utils/app-error.js';
import type { CreateEventInput } from './event.validation.js';

export const listEvents = async (search?: string) => {
  return events.findAllEvents(search);
};

export const getEvent = async (id: number) => {
  const event = await events.findEventWithOrganizer(id);
  if (!event) throw new AppError(404, 'Event not found');

  const { organizer_name, organizer_email, ...eventData } = event;
  return {
    ...eventData,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
  };
};

export const createEvent = async (input: CreateEventInput, organizerId: number) => {
  return events.createEvent(input, organizerId);
};
