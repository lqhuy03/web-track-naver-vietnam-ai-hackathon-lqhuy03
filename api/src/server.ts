import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./env";
import { auth } from "./middleware/auth";
import { tasks } from "./routes/tasks";
import { health } from "./routes/health";
import { authRoute } from "./routes/auth";
import { whoami } from "./routes/whoami";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
console.log("[boot] AUTH_MODE=%s JWT_AUD=%s PORT=%s", env.AUTH_MODE, env.JWT_AUD, env.PORT);

app.get("/", (_req, res) => res.json({ name: "campusflow-api" }));
app.use("/health", health);
app.use("/auth", authRoute);      // LOCAL login for testing
app.use("/tasks", auth, tasks);   // protected
app.use("/whoami", auth, whoami); // protected

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(env.PORT, () => console.log(`[api] listening on :${env.PORT}`));
