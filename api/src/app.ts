
import express from "express";
import cors from "cors";
import assetRoutes from "./modules/assets/asset.routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.WEB_ORIGIN || "http://localhost:3001",
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Nexus DataOps API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/assets", assetRoutes);

// Handle unknown routes.
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error middleware must be registered last.
app.use(errorMiddleware);

export default app;
