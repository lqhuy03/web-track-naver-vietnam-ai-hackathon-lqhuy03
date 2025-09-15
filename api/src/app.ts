import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { whoami } from "./routes/whoami";

export const app = express();

// Network / trust proxy (Railway/Render)
app.set("trust proxy", true);

// CORS: whitelist nhiều origin (ENV hỗ trợ comma)
const allow = new Set(env.WEB_ORIGINS);
app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);          // curl/health
      if (allow.has(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

console.log(
  "[boot] AUTH_MODE=%s PORT=%s WEB_ORIGINS=%s",
  env.AUTH_MODE,
  env.PORT,
  env.WEB_ORIGINS.join(",")
);

// ===== Public
app.get("/", (_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);

// ===== Protected
app.use("/tasks", auth, tasks);
app.use("/whoami", auth, whoami);

// ===== 404
app.use((_req, res) => res.status(404).json({ error: "Not Found" }));

// ===== Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // CORS bị chặn thì trả message rõ ràng hơn
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "CORS blocked: origin not allowed" });
  }
  console.error("[error]", err);
  res.status(500).json({ error: "Internal Server Error" });
});
