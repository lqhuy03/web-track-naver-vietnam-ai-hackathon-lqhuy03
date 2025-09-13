import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { whoami } from "./routes/whoami";
// Nếu đã dùng Supabase rồi, có thể gỡ route LOCAL dưới đây:
// import { authRoute } from "./routes/auth";

const app = express();

// ===== CORS (chặt chẽ, whitelist tĩnh) =====
const allowed = [
"http://localhost:5173",
"https://<your-web-on-vercel>.vercel.app"
];
app.use(cors({ origin: allowed }));

// ===== Common middlewares =====
app.use(express.json());
app.use(morgan("dev"));

console.log("\[boot] AUTH\_MODE=%s PORT=%s", env.AUTH\_MODE, env.PORT);

// ===== Public routes =====
app.get("/", (\_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);
// Nếu vẫn muốn giữ LOCAL login để debug, bỏ comment dòng dưới:
// app.use("/auth", authRoute);

// ===== Protected routes (yêu cầu Bearer từ Supabase) =====
app.use("/tasks", auth, tasks);
app.use("/whoami", auth, whoami);

// ===== Error handler =====
app.use((err: any, \_req: express.Request, res: express.Response, \_next: express.NextFunction) => {
console.error(err);
res.status(500).json({ error: "Internal Server Error" });
});

// ===== Start =====
app.listen(env.PORT, () => console.log(`[api] listening on :${env.PORT}`));
