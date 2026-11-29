import { Router } from "express";
import { signup } from "./auth.controller.js";



export const authRoutes = Router();


authRoutes.post('/sigup', signup)