import express from "express";
import cors, { CorsOptions } from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { whoami } from "./routes/whoami";
// Nếu đã dùng Supabase rồi, có thể gỡ route LOCAL dưới đây:
// import { authRoute } from "./routes/auth";

const app = express();

// ===== CORS (phải đứng trước JSON parser & routes) =====
const allowlist = env.WEB_ORIGIN.split(",").map(s => s.trim());
const corsOptions: CorsOptions = {
  origin(origin, cb) {
    // cho phép cả request không có Origin (curl, Postman)
    if (!origin || allowlist.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));
// để cache theo Origin khác nhau (tốt cho proxy)
app.use((_, res, next) => { res.header("Vary", "Origin"); next(); });

// ===== Common middlewares =====
app.use(express.json());
app.use(morgan("dev"));

console.log("[boot] AUTH_MODE=%s PORT=%s WEB_ORIGIN=%s",
  env.AUTH_MODE, env.PORT, env.WEB_ORIGIN);

// ===== Public routes =====
app.get("/", (_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);
// Nếu vẫn muốn giữ LOCAL login để debug, bỏ comment dòng dưới:
// app.use("/auth", authRoute);

// ===== Protected routes (yêu cầu Bearer từ Supabase) =====
app.use("/tasks", auth, tasks);
app.use("/whoami", auth, whoami);

// ===== Error handler =====
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

// ===== Start =====
app.listen(env.PORT, () => console.log(`[api] listening on :${env.PORT}`));
