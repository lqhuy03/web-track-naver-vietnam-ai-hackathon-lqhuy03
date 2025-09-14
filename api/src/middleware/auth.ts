import { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify, JWTPayload, SignJWT } from "jose";
import { env } from "../env";

export type AuthUser = { sub: string; email?: string };

/** Verify Supabase token bằng HS256 (JWT secret) */
async function verifyWithSecret(token: string): Promise<JWTPayload> {
  if (!env.SUPABASE_JWT_SECRET) throw new Error("Missing SUPABASE_JWT_SECRET");
  const key = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);
  const { payload } = await jwtVerify(token, key, {
    audience: env.SUPABASE_JWT_AUD,
    issuer: env.SUPABASE_ISSUER, // optional
  });
  return payload;
}

/** Verify Supabase token bằng RS256 (JWKS) – fallback */
async function verifyWithJWKS(token: string): Promise<JWTPayload> {
  if (!env.SUPABASE_JWKS_URL) throw new Error("Missing SUPABASE_JWKS_URL");
  const JWKS = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));
  const { payload } = await jwtVerify(token, JWKS, {
    audience: env.SUPABASE_JWT_AUD,
    issuer: env.SUPABASE_ISSUER, // optional
  });
  return payload;
}

/** Verify LOCAL token tự ký (HS256) */
async function verifyLocal(token: string): Promise<JWTPayload> {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  const { payload } = await jwtVerify(token, key, { audience: env.JWT_AUD });
  return payload;
}

/** Middleware bảo vệ route */
export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ error: "Missing Bearer token" });

    let payload: JWTPayload;

    if (env.AUTH_MODE === "LOCAL") {
      payload = await verifyLocal(token);
    } else {
      // AUTH_MODE = SUPABASE
      if (env.SUPABASE_JWT_SECRET) payload = await verifyWithSecret(token);
      else payload = await verifyWithJWKS(token);
    }

    (req as any).user = { sub: String(payload.sub), email: String(payload.email || "") } as AuthUser;
    next();
  } catch (e: any) {
    return res.status(401).json({ error: "Unauthorized", detail: e?.message });
  }
}

/** Phát JWT LOCAL để test/CLI (sub = user.id) */
export async function issueLocalJWT(sub: string, email?: string) {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  const jwt = await new SignJWT({ sub, email, aud: env.JWT_AUD })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
  return jwt;
}
