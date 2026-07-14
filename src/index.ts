import express from "express";
import swaggerUi from "swagger-ui-express";
import { config } from "./config";
import { initDb } from "./db";
import { initCache } from "./cache";
import { initEvents } from "./events";
import { swaggerSpec } from "./swagger";
import { adminRouter } from "./routes/admin";
import { trackingRouter } from "./routes/tracking";

async function bootstrap() {
  await initDb();
  await initCache();
  await initEvents();

  const app = express();
  app.set("trust proxy", true);
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "affiliate-tracking-platform" });
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use("/api", adminRouter);
  app.use("/t", trackingRouter);

  app.listen(config.port, () => {
    console.log(JSON.stringify({ service: "affiliate-tracking-platform", port: config.port }));
  });
}

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
