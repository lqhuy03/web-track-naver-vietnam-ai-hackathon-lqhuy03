import express from "express";
import cors, { CorsOptions } from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { whoami } from "./routes/whoami";
// import { authRoute } from "./routes/auth"; // nếu cần LOCAL login để debug

const app = express();

/** ===== CORS (chặt chẽ, whitelist tĩnh + cho phép no-origin) ===== */
const allowlist = [
  "http://localhost:5173",
  "https://<your-web-on-vercel>.vercel.app",
];
const corsOptions: CorsOptions = {
  origin(origin, cb) {
    // Cho phép request không có Origin (curl/Postman)
    if (!origin) return cb(null, true);
    if (allowlist.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));
// Giúp CDN/proxy cache theo từng Origin
app.use((_, res, next) => { res.header("Vary", "Origin"); next(); });

/** ===== Common middlewares ===== */
app.use(express.json());
app.use(morgan("dev"));

console.log("[boot] AUTH_MODE=%s PORT=%s", env.AUTH_MODE, env.PORT);

/** ===== Public routes ===== */
app.get("/", (_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);
// app.use("/auth", authRoute); // bật nếu đang dùng AUTH_MODE=LOCAL

/** ===== Protected routes (yêu cầu Bearer) ===== */
app.use("/tasks", auth, tasks);
app.use("/whoami", auth, whoami);

/** ===== Error handler ===== */
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

/** ===== Start ===== */
app.listen(env.PORT, () => console.log(`[api] listening on :${env.PORT}`));
