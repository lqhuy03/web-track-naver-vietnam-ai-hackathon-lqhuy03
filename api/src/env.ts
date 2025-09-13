import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  DATABASE_URL: process.env.DATABASE_URL!,
  AUTH_MODE: (process.env.AUTH_MODE ?? "SUPABASE") as "SUPABASE" | "LOCAL",
  // HS256
  SUPABASE_JWT_SECRET: process.env.SUPABASE_JWT_SECRET,
  SUPABASE_JWT_AUD: process.env.SUPABASE_JWT_AUD ?? "authenticated",
  // RS256 (tuỳ chọn, nếu sau này bật JWKS)
  SUPABASE_JWKS_URL: process.env.SUPABASE_JWKS_URL,
  // Local fallback (không dùng khi SUPABASE)
  JWT_SECRET: process.env.JWT_SECRET ?? "dev_secret",
  JWT_AUD: process.env.JWT_AUD ?? "campusflow",
  WEB_ORIGIN: process.env.WEB_ORIGIN ?? "http://localhost:5173",
};
