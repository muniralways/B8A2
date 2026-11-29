import { insertUser } from "./auth.repository.js";
import type { SignupInput } from "./auth.validation.js";
import bcrypt from 'bcrypt';


export const signup = async (input: SignupInput)  =>{

    const password = await bcrypt.hash(input.password, 12);

    try {
        return await insertUser({...input,password })
    } catch (error) {
        
    }

}