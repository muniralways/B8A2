import { AppError } from "../../utils/app-error.js";
import { DbError } from "../../utils/dbError.js";
import { insertUser } from "./auth.repository.js";
import type { SignupInput } from "./auth.validation.js";
import bcrypt from 'bcrypt';


export const signup = async (input: SignupInput)  =>{

    const password = await bcrypt.hash(input.password, 12);

    try {
        return await insertUser({...input,password })
    } catch (error) {
        if(DbError(error, '23505', 'users_email_key')){
throw new AppError(409 ,'Email already registered')
        }
        throw error
    }

}