import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { whoami } from "./routes/whoami";

const app = express();

/** PORT: luôn ưu tiên PORT của Railway, ép số, fallback 3000 */
const PORT = Number(process.env.PORT || env.PORT || 3000);

/** CORS: chỉ add origin hợp lệ, và trả lỗi rõ ràng nếu bị chặn */
const allowList = new Set<string>([
  "http://localhost:5173",
  ...(env.WEB_ORIGIN ? [env.WEB_ORIGIN] : []),
]);
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // curl/health
      if (allowList.has(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(morgan("dev"));

console.log("[boot] AUTH_MODE=%s PORT=%s WEB_ORIGIN=%s", env.AUTH_MODE, PORT, env.WEB_ORIGIN);

/** Public */
app.get("/", (_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);

/** Protected */
app.use("/tasks", auth, tasks);
app.use("/whoami", auth, whoami);

/** Error handler */
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[error]", err);
  res.status(500).json({ error: "Internal Server Error" });
});

/** Quan trọng: bind 0.0.0.0 trên Railway */
app.listen(PORT, "0.0.0.0", () => console.log(`[api] listening on :${PORT}`));
