import compression from "compression";
import { app } from "./app";
import { env } from "./env";

const PORT = Number(process.env.PORT || env.PORT || 3000);
app.listen(PORT, "0.0.0.0", () => console.log(`[api] listening on :${PORT}`));

app.use(compression({ threshold: 512}));