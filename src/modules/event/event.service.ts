import { AppError } from '../../utils/app-error.js';
import * as eventRepo from './event.repository.js';
import type { CreateEventInput, UpdateEventInput } from './event.validation.js';

export const listEvents = (search?: string) => {
  return eventRepo.findAllEvents(search);
};

export const getEvent = async (id: number) => {
  const event = await eventRepo.findEventWithOrganizer(id);
  if (!event) throw new AppError(404, 'Event not found');

  const { organizer_name, organizer_email, ...rest } = event;

  return {
    ...rest,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
  };
};

export const createEvent = (input: CreateEventInput, organizerId: number) => {
  return eventRepo.createEvent(input, organizerId);
};

export const updateEvent = async (
  id: number,
  input: UpdateEventInput,
  userId: number
) => {
  const event = await eventRepo.findEventById(id);
  if (!event) throw new AppError(404, 'Event not found');

  if (event.organizer_id !== userId) {
    throw new AppError(403, 'You can only update your own events');
  }

  let sold = 0;
  if (input.total_seats !== undefined) {
    sold = await eventRepo.countConfirmedTickets(id);

    if (input.total_seats < sold) {
      throw new AppError(400, 'Total seats cannot be less than tickets already sold');
    }
  }

  return eventRepo.updateEvent(id, input, sold);
};

export const deleteEvent = async (id: number, userId: number) => {
  const event = await eventRepo.findEventById(id);
  if (!event) throw new AppError(404, 'Event not found');

  if (event.organizer_id !== userId) {
    throw new AppError(403, 'You can only delete your own events');
  }

  const hasBookings = await eventRepo.hasConfirmedBookings(id);
  if (hasBookings) {
    throw new AppError(400, 'Cannot delete an event with confirmed bookings');
  }

  await eventRepo.deleteEvent(id);
};
