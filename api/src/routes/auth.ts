import { Router } from "express";
import { z } from "zod";
import { issueLocalJWT } from "../middleware/auth";
import { prisma } from "../services/taskService";
import { env } from "../env";

export const authRoute = Router();

// POST /auth/login { email }  -> chỉ cho LOCAL mode
authRoute.post("/login", async (req, res) => {
  if (env.AUTH_MODE !== "LOCAL") {
    return res.status(404).json({ error: "Disabled in non-LOCAL mode" });
  }
  const body = z.object({ email: z.string().email() }).parse(req.body);

  // Tạo hoặc lấy user theo email
  const user = await prisma.user.upsert({
    where: { email: body.email },
    create: { email: body.email, display_name: body.email.split("@")[0] },
    update: {},
  });

  // sub = user.id (UUID), email = email
  const token = await issueLocalJWT(user.id, body.email);
  res.json({ access_token: token, user: { id: user.id, email: user.email } });
});
