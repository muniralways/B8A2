import { email, z } from "zod";
import { roleSchema } from "../../utils/validations.js";


export const singup = z.object({
    name: z.string().trim().min(3).max(100),
    email: z.string().trim().min(3).pipe(z.email()),
    role: roleSchema,
    password: z.string().min(8, 'Password must be 7 characters')
})


export const login = z.object({
    email: z.string().trim().pipe(z.email()),
    password: z.string().trim().min(8, 'Passoword must be 8 characters')
})



export type SignupInput = z.output<typeof singup>;
export type LoginInput = z.output<typeof login>


