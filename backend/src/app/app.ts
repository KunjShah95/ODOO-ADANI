// src/app/app.ts

import express from "express";
import cors from "cors";
import { HTTP_CONFIG } from "../config/http.config.js";
import { errorHandler } from "../middleware/error-handler.middleware.js";
import approvalRuleRoutes from "../routes/approval-rule.routes.js";
import auditRoutes from "../routes/audit.routes.js";
import authRoutes from "../routes/auth.routes.js";
import bomRoutes from "../routes/bom.routes.js";
import ecoRoutes from "../routes/eco.routes.js";
import { healthRouter } from "../routes/health.routes.js";
import productRoutes from "../routes/product.routes.js";
import reportRoutes from "../routes/report.routes.js";
import stageRoutes from "../routes/stage.routes.js";

export const app = express();

// origin "*" + credentials: true is invalid per CORS spec and can cause "Failed to fetch"
app.use(
    cors({
        origin: process.env.NODE_ENV === "production"
            ? (process.env.CORS_ORIGIN || "*")
            : ["http://localhost:3000", "http://127.0.0.1:3000"],
        credentials: true,
    })
);
app.use(express.json({ limit: HTTP_CONFIG.jsonLimit }));

// Health and diagnostic routes
app.use("/health", healthRouter);

// API Routes
app.use("/api/approval-rules", approvalRuleRoutes);
app.use("/api/audits", auditRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/boms", bomRoutes);
app.use("/api/ecos", ecoRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/stages", stageRoutes);

// Static files for uploads
app.use("/uploads", express.static("uploads"));

app.use(errorHandler);
