// src/app/app.ts

import express from "express";
import cors from "cors";
import { HTTP_CONFIG } from "../config/http.config.js";
import { errorHandler } from "../middleware/error-handler.middleware.js";
import { auditContextMiddleware, auditResponseMiddleware } from "../middleware/audit.middleware.js";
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

app.use(cors());
app.use(express.json({ limit: HTTP_CONFIG.jsonLimit }));

// Audit middleware for automatic logging
app.use(auditContextMiddleware);
app.use(auditResponseMiddleware);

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

app.use(errorHandler);

