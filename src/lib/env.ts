import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL অবশ্যই একটি বৈধ PostgreSQL URL হতে হবে"),
  DIRECT_DATABASE_URL: z.string().url().optional(),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET কমপক্ষে ৩২ অক্ষরের হতে হবে"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates required server environment variables on demand.
 * Call inside server-only code (never import in client components).
 */
export function getServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${missing}`);
  }
  return parsed.data;
}
