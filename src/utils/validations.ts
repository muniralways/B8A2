import { z } from "zod";


export const roleSchema = z.enum(['attendee', 'organizer']);



export type Role = z.infer<typeof roleSchema>;