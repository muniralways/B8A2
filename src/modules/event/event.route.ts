import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.middleware.js';
import { createEvent } from './event.controller.js';

export const eventRoutes = Router();

eventRoutes.post('/', authenticate, requireRole('organizer'), createEvent);
