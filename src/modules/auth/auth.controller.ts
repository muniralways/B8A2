import type { Request, Response } from 'express';
import { AppError } from '../../utils/app-error.js';
import { apiRespond } from '../../utils/api-response.js';
import * as authService from './auth.service.js';
import { signupRequest } from './auth.validation.js';

export async function register(req: Request, res: Response): Promise<void> {
  const result = signupRequest.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));
    throw new AppError(400, 'Validation Error', errors);
  }

  const user = await authService.signup(result.data);
  apiRespond(res, 201, 'User registered successfully', user);
}
