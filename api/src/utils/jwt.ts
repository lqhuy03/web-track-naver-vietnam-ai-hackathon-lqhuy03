// api/src/utils/jwt.ts
import type { Request } from "express";
import {
  createRemoteJWKSet,
  jwtVerify,
  SignJWT,
  decodeJwt,
  type JWTPayload,
  // Removed JWKSMultiple as it is not exported by 'jose'
} from "jose";
import { env } from "../env";

export type JwtUser = { sub: string; email?: string };

// ---------- helpers: header parsing ----------
export function getBearerToken(req: Request): string | null {
  const hdr = req.headers.authorization || "";
  return hdr.startsWith("Bearer ") ? hdr.slice(7) : null;
}

export function getDevUserId(req: Request): string | null {
  const h = req.headers["x-user-id"];
  if (!h) return null;
  if (Array.isArray(h)) return String(h[0] ?? "").trim() || null;
  return String(h).trim() || null;
}

// ---------- JWKS cache ----------
let cachedJWKS: ReturnType<typeof createRemoteJWKSet> | null = null;
function getJWKSUrl(): string | null {
  if (env.SUPABASE_JWKS_URL) return env.SUPABASE_JWKS_URL;
  if (env.SUPABASE_ISSUER) {
    const base = env.SUPABASE_ISSUER.replace(/\/+$/, "");
    return `${base}/keys`;
  }
  return null;
}
function getJWKS(): ReturnType<typeof createRemoteJWKSet> {
  if (!cachedJWKS) {
    const url = getJWKSUrl();
    if (!url) throw new Error("Missing SUPABASE_JWKS_URL / SUPABASE_ISSUER");
    cachedJWKS = createRemoteJWKSet(new URL(url));
  }
  return cachedJWKS;
}

// ---------- verify/sign ----------
export async function verifySupabaseJWT(token: string): Promise<JWTPayload> {
  if (env.SUPABASE_JWT_SECRET) {
    const key = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);
    const { payload } = await jwtVerify(token, key, {
      audience: env.SUPABASE_JWT_AUD,
      issuer: env.SUPABASE_ISSUER, // optional
    });
    return payload;
  }
  const JWKS = getJWKS(); // Removed type assertion to JWKSMultiple
  const { payload } = await jwtVerify(token, JWKS, {
    audience: env.SUPABASE_JWT_AUD,
    issuer: env.SUPABASE_ISSUER, // optional
  });
  return payload;
}

export async function verifyLocalJWT(token: string): Promise<JWTPayload> {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  const { payload } = await jwtVerify(token, key, { audience: env.JWT_AUD });
  return payload;
}

export async function signLocalJWT(
  sub: string,
  email?: string,
  expiresIn: string = "7d"
): Promise<string> {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  return new SignJWT({ sub, email, aud: env.JWT_AUD })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(key);
}

// ---------- decode (không verify) ----------
export function decodeUnsafe(token?: string): JWTPayload | null {
  try {
    if (!token) return null;
    return decodeJwt(token);
  } catch {
    return null;
  }
}

// ---------- mode & normalize ----------
export type AuthMode = "DEV" | "SUPABASE" | "LOCAL";
export function getAuthMode(): AuthMode {
  const m = (env.AUTH_MODE || "DEV").toString().toUpperCase();
  return (["DEV", "SUPABASE", "LOCAL"].includes(m) ? m : "DEV") as AuthMode;
}

export function payloadToUser(p?: JWTPayload | null): JwtUser | null {
  if (!p?.sub) return null;
  return { sub: String(p.sub), email: p.email ? String(p.email) : undefined };
}

// ---------- feature flags ----------
export function isDevHeaderAllowed(): boolean {
  // Cho phép fallback x-user-id nếu ALLOW_DEV_X_USER=1, mặc định true ở dev
  if (env.ALLOW_DEV_X_USER === "1") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return false;
}
