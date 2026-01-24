// src/app/app.ts

import express from "express";
import cors from "cors";
import { HTTP_CONFIG } from "../config/http.config.js";
import { errorHandler } from "../middleware/error-handler.middleware.js";
import { healthRouter } from "../routes/health.routes.js";
import authRoutes from "../routes/auth.routes.js";
import bomRoutes from "../routes/bom.routes.js";
import ecoRoutes from "../routes/eco.routes.js";


export const app = express();

app.use(cors());
app.use(express.json({ limit: HTTP_CONFIG.jsonLimit }));

// Health and diagnostic routes
app.use("/health", healthRouter);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/boms", bomRoutes);
app.use("/api/ecos", ecoRoutes);

app.use(errorHandler);
