import { prisma } from "./db";

/** Tạo hoặc lấy user theo email, trả về bản ghi user */
export async function getOrCreateUserByEmail(email: string) {
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, display_name: email.split("@")[0] },
    update: {},
  });
  return user;
}
