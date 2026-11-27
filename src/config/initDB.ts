import { z } from "zod";



 const envSchema = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    PORT : z.coerce.number().int().min(1).max(65_535).default(5000)
})


export const env = envSchema;