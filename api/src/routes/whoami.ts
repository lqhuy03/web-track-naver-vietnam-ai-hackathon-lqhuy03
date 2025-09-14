import { Router } from "express";
export const whoami = Router();

whoami.get("/", (req, res) => {
  const u = (req as any).user as { sub: string; email?: string };
  res.json({ user_id: u.sub, email: u.email ?? null });
});
