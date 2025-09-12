import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: process.env.DATABASE_URL!,
  AUTH_MODE: (process.env.AUTH_MODE ?? "LOCAL") as "SUPABASE" | "LOCAL",
  SUPABASE_JWKS_URL: process.env.SUPABASE_JWKS_URL,
  SUPABASE_JWT_AUD: process.env.SUPABASE_JWT_AUD ?? "authenticated",
  JWT_SECRET: process.env.JWT_SECRET ?? "dev_secret",
  JWT_AUD: process.env.JWT_AUD ?? "campusflow",
};