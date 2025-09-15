import "dotenv/config";

const bool = (v?: string) =>
  v === "1" || v?.toLowerCase?.() === "true";
const list = (v?: string, extra: string[] = []) =>
  [...new Set([...(v ? v.split(",").map(s => s.trim()).filter(Boolean) : []), ...extra])];

export const env = {
  // ===== Server =====
  PORT: Number(process.env.PORT ?? 4000),

  // ===== Database =====
  DATABASE_URL: process.env.DATABASE_URL, // có thể undefined nếu AUTH_MODE=LOCAL

  // ===== Auth mode =====
  AUTH_MODE: (process.env.AUTH_MODE ?? "LOCAL") as "SUPABASE" | "LOCAL",

  // ===== Supabase (ưu tiên HS256) =====
  SUPABASE_JWT_SECRET: process.env.SUPABASE_JWT_SECRET,
  SUPABASE_JWT_AUD: process.env.SUPABASE_JWT_AUD ?? "authenticated",
  SUPABASE_ISSUER: process.env.SUPABASE_ISSUER,

  // ===== RS256 JWKS (fallback) =====
  SUPABASE_JWKS_URL: process.env.SUPABASE_JWKS_URL,

  // ===== Local JWT (khi AUTH_MODE=LOCAL) =====
  JWT_SECRET: process.env.JWT_SECRET ?? "dev_secret",
  JWT_AUD: process.env.JWT_AUD ?? "campusflow",

  // ===== Frontend CORS =====
  WEB_ORIGIN: process.env.WEB_ORIGIN ?? "http://localhost:5173",
  WEB_ORIGINS: list(process.env.WEB_ORIGIN, ["http://localhost:5173"]),

  // ===== Dev helpers =====
  ALLOW_DEV_X_USER: process.env.ALLOW_DEV_X_USER, // "1" | "0" | undefined
  get allowDevHeader() { return bool(process.env.ALLOW_DEV_X_USER ?? "1"); },
} as const;
