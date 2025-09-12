import { Router } from "express";
export const whoami = Router();
whoami.get("/", (req, res) => {
  res.json({ user: (req as any).user ?? null });
});
