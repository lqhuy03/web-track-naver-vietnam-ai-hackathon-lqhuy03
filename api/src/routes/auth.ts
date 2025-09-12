import { Router } from "express";
import { z } from "zod";
import { issueLocalJWT } from "../middleware/auth";
// dùng prisma chung
import { prisma } from "../services/taskService"; // hoặc từ ./db nếu bạn đã tách
// hoặc dùng userService mới tạo
// import { getOrCreateUserByEmail } from "../services/userService";

export const authRoute = Router();

authRoute.post("/login", async (req, res) => {
  const body = z.object({ email: z.string().email() }).parse(req.body);

  // C1: dùng trực tiếp prisma.upsert
  const user = await prisma.user.upsert({
    where: { email: body.email },
    create: { email: body.email, display_name: body.email.split("@")[0] },
    update: {},
  });

  // C2: nếu tạo userService ở bước 1:
  // const user = await getOrCreateUserByEmail(body.email);

  // Phát token với sub = user.id (UUID), email = email
  const token = await issueLocalJWT(user.id, body.email);
  res.json({ access_token: token, user: { id: user.id, email: user.email } });
});
