import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.middleware.js';
import { createEvent, listEvents } from './event.controller.js';

export const eventRoutes = Router();

eventRoutes.get('/', listEvents);
eventRoutes.post('/', authenticate, requireRole('organizer'), createEvent);
