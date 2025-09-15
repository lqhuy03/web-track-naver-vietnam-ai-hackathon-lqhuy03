import { app } from "./app";
import { env } from "./env";

const PORT = Number(process.env.PORT || env.PORT || 3000);

// Quan trọng khi deploy PaaS: bind 0.0.0.0
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[api] listening on :${PORT}`);
});
