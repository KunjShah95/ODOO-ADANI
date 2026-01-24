// src/app/app.ts

import express from "express";
import cors from "cors";
import { HTTP_CONFIG } from "../config/http.config.js";
import { errorHandler } from "../middleware/error-handler.middleware.js";
import { healthRouter } from "../routes/health.routes.js";

export const app = express();

app.use(cors());
app.use(express.json({ limit: HTTP_CONFIG.jsonLimit }));

// Health and diagnostic routes
app.use("/health", healthRouter);

app.use(errorHandler);
