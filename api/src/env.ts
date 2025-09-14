import "dotenv/config";

export const env = {
  // ===== Server =====
  PORT: Number(process.env.PORT ?? 4000),

  // ===== Database =====
  DATABASE_URL: process.env.DATABASE_URL, // có thể undefined nếu AUTH_MODE=LOCAL & chưa cần DB

  // ===== Auth mode =====
  AUTH_MODE: (process.env.AUTH_MODE ?? "LOCAL") as "SUPABASE" | "LOCAL",

  // ===== Supabase (chọn 1 trong 2 cách verify) =====
  // C1: HS256 bằng shared secret (ƯU TIÊN)
  SUPABASE_JWT_SECRET: process.env.SUPABASE_JWT_SECRET,
  SUPABASE_JWT_AUD: process.env.SUPABASE_JWT_AUD ?? "authenticated",
  SUPABASE_ISSUER: process.env.SUPABASE_ISSUER, // optional

  // C2: RS256 qua JWKS (fallback nếu không có secret)
  SUPABASE_JWKS_URL: process.env.SUPABASE_JWKS_URL,

  // ===== Local JWT (dùng khi AUTH_MODE=LOCAL) =====
  JWT_SECRET: process.env.JWT_SECRET ?? "dev_secret",
  JWT_AUD: process.env.JWT_AUD ?? "campusflow",

  // ===== Frontend CORS =====
  WEB_ORIGIN: process.env.WEB_ORIGIN ?? "http://localhost:5173",
};
