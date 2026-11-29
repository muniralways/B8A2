import type { Request, Response } from "express";
import { apiRespond } from "../../utils/api-response.js";
import * as authService from "./auth.service.js"

export const signup= async (req: Request , res: Response): Promise<void> => {
    apiRespond(res,201, 'User registered successfully', authService.signup(req.body))
}