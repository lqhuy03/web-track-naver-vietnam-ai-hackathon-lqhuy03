import { Router } from "express";
import { prisma } from "../services/taskService";
export const health = Router();

health.get("/", async (_req, res) => {
  try { await prisma.$queryRaw`SELECT 1`; res.json({ ok: true }); }
  catch { res.json({ ok: false }); }
});
