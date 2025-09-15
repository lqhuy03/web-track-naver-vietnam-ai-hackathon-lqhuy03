import { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify, JWTPayload, SignJWT } from "jose";
import { env } from "../env";

export type AuthUser = { sub: string; email?: string };

/* ---------------- Utils ---------------- */
function bearerToken(req: Request): string | null {
  const hdr = req.headers.authorization || "";
  return hdr.startsWith("Bearer ") ? hdr.slice(7) : null;
}
function devUserFromHeader(req: Request): string | null {
  const h = req.headers["x-user-id"];
  if (!h) return null;
  if (Array.isArray(h)) return String(h[0] ?? "").trim() || null;
  return String(h).trim() || null;
}

/* ---------------- Verifiers (cached) ---------------- */
let cachedJWKS: ReturnType<typeof createRemoteJWKSet> | null = null;

async function verifyWithSecret(token: string): Promise<JWTPayload> {
  if (!env.SUPABASE_JWT_SECRET) throw new Error("Missing SUPABASE_JWT_SECRET");
  const key = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);
  const { payload } = await jwtVerify(token, key, {
    audience: env.SUPABASE_JWT_AUD,
    issuer: env.SUPABASE_ISSUER, // optional
  });
  return payload;
}

async function verifyWithJWKS(token: string): Promise<JWTPayload> {
  const jwksURL =
    env.SUPABASE_JWKS_URL ||
    (env.SUPABASE_ISSUER ? `${env.SUPABASE_ISSUER.replace(/\/+$/, "")}/keys` : undefined);
  if (!jwksURL) throw new Error("Missing SUPABASE_JWKS_URL / SUPABASE_ISSUER");
  if (!cachedJWKS) cachedJWKS = createRemoteJWKSet(new URL(jwksURL));
  const { payload } = await jwtVerify(token, cachedJWKS, {
    audience: env.SUPABASE_JWT_AUD,
    issuer: env.SUPABASE_ISSUER, // optional
  });
  return payload;
}

async function verifyLocal(token: string): Promise<JWTPayload> {
  const key = new TextEncoder().encode(env.JWT_SECRET);
  const { payload } = await jwtVerify(token, key, { audience: env.JWT_AUD });
  return payload;
}

/* ---------------- Middleware ---------------- */
export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.method === "OPTIONS") return res.sendStatus(204);

    // "DEV" | "SUPABASE" | "LOCAL"
    const mode = ((env as any).AUTH_MODE || "DEV").toString().toUpperCase() as
      | "DEV"
      | "SUPABASE"
      | "LOCAL";
    const token = bearerToken(req);

    /* ===== DEV mode =====
       - Nếu có Bearer → cố gắng verify (secret/JWKS/local). Nếu OK → dùng Bearer.
       - Nếu không (hoặc verify thất bại) → fallback x-user-id (hoặc "demo"). */
    if (mode === "DEV") {
      if (token) {
        try {
          let payload: JWTPayload | null = null;
          if (env.SUPABASE_JWT_SECRET) payload = await verifyWithSecret(token);
          else if (env.SUPABASE_ISSUER || env.SUPABASE_JWKS_URL) payload = await verifyWithJWKS(token);
          else if (env.JWT_SECRET) payload = await verifyLocal(token);

          if (payload?.sub) {
            (req as any).user = {
              sub: String(payload.sub),
              email: payload.email ? String(payload.email) : undefined,
            } as AuthUser;
            return next();
          }
        } catch {
          // Ignore & fallback to x-user-id
        }
      }
      const uid = devUserFromHeader(req) || "demo";
      (req as any).user = { sub: uid } as AuthUser;
      return next();
    }

    /* ===== SUPABASE mode =====
       - YÊU CẦU Bearer hợp lệ (HS256 secret ưu tiên; nếu không có → JWKS).
       - Fallback x-user-id chỉ khi ALLOW_DEV_X_USER=1 hoặc NODE_ENV !== "production". */
    if (mode === "SUPABASE") {
      if (!token) {
        if (env.ALLOW_DEV_X_USER === "1" || process.env.NODE_ENV !== "production") {
          const uid = devUserFromHeader(req);
          if (uid) {
            (req as any).user = { sub: uid } as AuthUser;
            return next();
          }
        }
        return res.status(401).json({ error: "Missing Bearer token" });
      }
      const payload = env.SUPABASE_JWT_SECRET ? await verifyWithSecret(token) : await verifyWithJWKS(token);
      (req as any).user = {
        sub: String(payload.sub),
        email: payload.email ? String(payload.email) : undefined,
      } as AuthUser;
      return next();
    }

    /* ===== LOCAL mode =====
       - Verify JWT tự ký (HS256) với JWT_SECRET/JWT_AUD.
       - Tùy chọn fallback x-user-id như trên. */
    if (mode === "LOCAL") {
      if (!token) {
        if (env.ALLOW_DEV_X_USER === "1" || process.env.NODE_ENV !== "production") {
          const uid = devUserFromHeader(req);
          if (uid) {
            (req as any).user = { sub: uid } as AuthUser;
            return next();
          }
        }
        return res.status(401).json({ error: "Missing Bearer token" });
      }
      const payload = await verifyLocal(token);
      (req as any).user = {
        sub: String(payload.sub),
        email: payload.email ? String(payload.email) : undefined,
      } as AuthUser;
      return next();
    }

    // Không nên tới đây
    return res.status(500).json({ error: "Invalid AUTH_MODE" });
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
