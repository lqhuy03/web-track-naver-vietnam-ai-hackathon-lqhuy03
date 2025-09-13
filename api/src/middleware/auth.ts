import { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify, JWTPayload } from "jose";
import { env } from "../env";

export type AuthUser = { sub: string; email?: string };

async function verifyWithSecret(token: string): Promise<JWTPayload> {
  const key = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);
  // aud mặc định "authenticated"; iss là .../auth/v1
  return (await jwtVerify(token, key, {
    audience: env.SUPABASE_JWT_AUD,
    // issuer không bắt buộc, nhưng nếu muốn chặt chẽ:
    // issuer: env.SUPABASE_ISSUER, // ví dụ: https://<project>.supabase.co/auth/v1
  })).payload;
}

async function verifyWithJWKS(token: string): Promise<JWTPayload> {
  if (!env.SUPABASE_JWKS_URL) throw new Error("Missing SUPABASE_JWKS_URL");
  const JWKS = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));
  return (await jwtVerify(token, JWKS, { audience: env.SUPABASE_JWT_AUD })).payload;
}

export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ error: "Missing Bearer token" });

    let payload: JWTPayload | null = null;

    // ƯU TIÊN HS256 (JWT secret). Nếu không có secret, thử JWKS (RS256).
    if (env.SUPABASE_JWT_SECRET) {
      payload = await verifyWithSecret(token);
    } else {
      payload = await verifyWithJWKS(token);
    }

    (req as any).user = { sub: String(payload.sub), email: String(payload.email || "") } as AuthUser;
    next();
  } catch (e: any) {
    return res.status(401).json({ error: "Unauthorized", detail: e?.message });
  }
}
