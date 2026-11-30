import type { Request, Response } from 'express';
import { currentUser } from '../../middleware/auth.middleware.js';
import { AppError } from '../../utils/app-error.js';
import { apiRespond } from '../../utils/api-response.js';
import * as eventService from './event.service.js';
import { createEventRequest, eventIdRequest, updateEventRequest } from './event.validation.js';

export const listEvents = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const events = await eventService.listEvents(search || undefined);

  apiRespond(res, 200, 'Events retrieved successfully', events);
};

export const getEvent = async (req: Request, res: Response): Promise<void> => {
  const result = eventIdRequest.shape.params.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'id',
      message: issue.message,
    }));

    throw new AppError(400, 'Validation Error', errors);
  }

  const event = await eventService.getEvent(result.data.id);

  apiRespond(res, 200, 'Event retrieved successfully', event);
};

export const createEvent = async (req: Request, res: Response): Promise<void> => {
  const result = createEventRequest.shape.body.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));

    throw new AppError(400, 'Validation Error', errors);
  }

  const event = await eventService.createEvent(result.data, currentUser(req).id);

  apiRespond(res, 201, 'Event created successfully', event);
};

export const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const result = updateEventRequest.safeParse({
    params: req.params,
    body: req.body,
  });

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));

    throw new AppError(400, 'Validation Error', errors);
  }

  const event = await eventService.updateEvent(
    result.data.params.id,
    result.data.body,
    currentUser(req).id
  );

  apiRespond(res, 200, 'Event updated successfully', event);
};

export const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  const result = eventIdRequest.shape.params.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'id',
      message: issue.message,
    }));

    throw new AppError(400, 'Validation Error', errors);
  }

  await eventService.deleteEvent(result.data.id, currentUser(req).id);

  apiRespond(res, 200, 'Event deleted successfully', null);
};
