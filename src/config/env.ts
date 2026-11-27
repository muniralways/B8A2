import { z } from "zod";

interface Env {
    port: number,
    database_url : string | undefined
}

const envSchema = {
    port : z.coerce.number(process.env.PORT),
    database_url :  process.env.DATABASE_URL
}


export const env = envSchema;