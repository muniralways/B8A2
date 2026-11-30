import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.middleware.js';
import { createEvent, getEvent, listEvents, updateEvent } from './event.controller.js';

export const eventRoutes = Router();

eventRoutes.get('/', listEvents);
eventRoutes.get('/:id', getEvent);
eventRoutes.post('/', authenticate, requireRole('organizer'), createEvent);
eventRoutes.patch('/:id', authenticate, requireRole('organizer'), updateEvent);
