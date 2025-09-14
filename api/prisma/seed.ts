import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // user demo (id = email) – cho dễ test local
  const email = "demo@campusflow.dev";
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, display_name: "Demo User" }
  });

  const now = new Date();
  const samples = [
    { title: "Hackathon Report", priority: 1, plusHours: -12 },
    { title: "Study SQL", priority: 2, plusHours: 6 },
    { title: "Gym Training", priority: 3, plusHours: 20 },
    { title: "Team Meeting", priority: 2, plusHours: 2 },
    { title: "Read Algorithms", priority: 2, plusHours: 48 },
    { title: "Review PR", priority: 1, plusHours: -4 },
    { title: "Leetcode Practice", priority: 2, plusHours: 30 },
    { title: "English Speaking", priority: 3, plusHours: 54 },
    { title: "Databases Lab", priority: 1, plusHours: 10 },
    { title: "System Design Notes", priority: 2, plusHours: 72 }
  ];

  for (const s of samples) {
    const due = new Date(now.getTime() + s.plusHours * 3600 * 1000);
    await prisma.task.create({
      data: {
        user_id: user.id,
        title: s.title,
        description: "Demo data for CampusFlow",
        priority: s.priority,
        status: "todo",
        due_at: due
      }
    });
  }

  console.log("✅ Seeded demo user & tasks (fake data only).");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
