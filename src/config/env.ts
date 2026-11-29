import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  DATABASE_HOST_IP: z.ipv4().optional(),
  PORT: z.coerce.number().int().min(1).max(65_535).default(5000),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const names = result.error.issues.map(({ path }) => path.join('.'));
  throw new Error(`Missing or invalid environment settings: ${names.join(', ')}`);
}

export const env = result.data;
