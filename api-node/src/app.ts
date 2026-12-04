import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { openApiSpec } from "./docs/openapi.js";
import { attachRequestContext } from "./middleware/auth.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { deviceRouter } from "./routes/deviceRoutes.js";
import { favoriteRouter } from "./routes/favoriteRoutes.js";
import { inquiryRouter, tourRouter } from "./routes/inquiryTourRoutes.js";
import { insightsRouter } from "./routes/insightsRoutes.js";
import { propertyRouter } from "./routes/propertyRoutes.js";
import { uploadRouter } from "./routes/uploadRoutes.js";
import { checkPythonHealth } from "./services/pythonBridge.js";
import { sendError, sendSuccess } from "./utils/apiResponse.js";

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: env.corsOrigins === "*" ? true : env.corsOrigins.split(",") }));
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("tiny"));
  app.use(attachRequestContext);

  app.use("/uploads", express.static(env.uploadDir));

  app.get("/api/v1/health", async (_req, res) => {
    const mongoReady = mongoose.connection.readyState === 1;
    const pythonReady = await checkPythonHealth();
    sendSuccess(res, {
      status: mongoReady ? "ok" : "degraded",
      service: "keystone-node-gateway",
      mongodb: mongoReady ? "connected" : "disconnected",
      pythonService: pythonReady ? "connected" : "offline",
    });
  });

  app.get("/api/v1/openapi.json", (_req, res) => {
    res.json(openApiSpec);
  });
  app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/properties", propertyRouter);
  app.use("/api/v1/favorites", favoriteRouter);
  app.use("/api/v1/inquiries", inquiryRouter);
  app.use("/api/v1/tours", tourRouter);
  app.use("/api/v1/insights", insightsRouter);
  app.use("/api/v1", insightsRouter); // exposes /api/v1/valuation/estimate and /api/v1/tools/*
  app.use("/api/v1", deviceRouter); // exposes /api/v1/app/config and /api/v1/devices/*
  app.use("/api/v1/uploads", uploadRouter);
  app.use("/api/v1/admin", adminRouter);

  app.use((_req, res) => {
    sendError(res, 404, "ROUTE_NOT_FOUND", "Requested API endpoint does not exist");
  });

  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      sendError(res, 500, "INTERNAL_ERROR", err.message || "Unexpected server error");
    },
  );

  return app;
}
