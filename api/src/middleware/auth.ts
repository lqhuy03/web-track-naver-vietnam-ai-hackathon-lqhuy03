import { NextFunction, Request, Response } from "express";
import { jwtVerify, createRemoteJWKSet, SignJWT } from "jose";
import { env } from "../env";

export type AuthUser = { sub: string; email?: string };

async function verifySupabase(token: string): Promise<AuthUser> {
  if (!env.SUPABASE_JWKS_URL) throw new Error("Missing SUPABASE_JWKS_URL");
  const JWKS = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));
  const { payload } = await jwtVerify(token, JWKS, { audience: env.SUPABASE_JWT_AUD });
  return { sub: String(payload.sub), email: String(payload.email || "") };
}

async function verifyLocal(token: string): Promise<AuthUser> {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  // Nới lỏng cho môi trường LOCAL: bỏ audience, thêm clockTolerance & alg
  const { payload } = await jwtVerify(token, key, {
    algorithms: ["HS256"],
    clockTolerance: "2 min",
    // audience: env.JWT_AUD,  // tắt trong LOCAL để tránh mismatch do môi trường
  });
  return { sub: String(payload.sub), email: String(payload.email || "") };
}

export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ error: "Unauthorized", detail: "MISSING_BEARER" });

    const user = env.AUTH_MODE === "SUPABASE" ? await verifySupabase(token) : await verifyLocal(token);
    (req as any).user = user;
    next();
  } catch (e: any) {
    return res.status(401).json({ error: "Unauthorized", detail: e?.message });
  }
}

export async function issueLocalJWT(sub: string, email?: string) {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  const jwt = await new SignJWT({ sub, email, aud: env.JWT_AUD })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
  return jwt;
}

