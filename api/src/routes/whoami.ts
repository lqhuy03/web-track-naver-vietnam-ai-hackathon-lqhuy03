import { Router } from "express";
import { ensureUser } from "../services/taskService";

type JwtUser = { sub: string; email?: string };

export const whoami = Router();

whoami.get("/", async (req, res, next) => {
  try {
    const user = (req as any).user as JwtUser;
    if (!user?.sub) return res.status(401).json({ error: "Unauthorized" });
    await ensureUser(user.sub, user.email);
    res.json({ id: user.sub, email: user.email ?? null });
  } catch (e) {
    next(e);
  }
});
