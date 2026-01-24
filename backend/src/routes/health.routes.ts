// src/routes/health.routes.ts

import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { env } from "../config/envconfig.js";

export const healthRouter = Router();

// =============================
// @route   GET /health
// @desc    Basic server health check
// @access  Public
// =============================
healthRouter.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// =============================
// @route   GET /health/live
// @desc    Liveness probe - Server is running
// @access  Public
// =============================
healthRouter.get("/live", (_req, res) => {
  res.status(200).json({
    status: "alive",
    message: "Server is operational",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// =============================
// @route   GET /health/ready
// @desc    Readiness probe - All services ready
// @access  Public
// =============================
healthRouter.get("/ready", async (_req, res) => {
  try {
    // Check database connectivity
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "ready",
      message: "All services are ready",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "not-ready",
      message: "Service unavailable",
      database: "disconnected",
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    });
  }
});

// =============================
// @route   GET /health/status
// @desc    Detailed health status
// @access  Public
// =============================
healthRouter.get("/status", async (_req, res) => {
  const checks: Record<string, unknown> = {
    server: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };

  // Check database connectivity
  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = {
      status: "connected",
      url: env.databaseUrl ? "configured" : "not-configured",
    };
  } catch (error) {
    checks.database = {
      status: "error",
      message: error instanceof Error ? error.message : "Unknown error",
    };
  }

  // Check environment variables
  const requiredEnvVars = ["PORT", "NODE_ENV"];
  const envVarsStatus: Record<string, boolean> = {};

  requiredEnvVars.forEach((varName) => {
    envVarsStatus[varName] = Boolean(process.env[varName]);
  });

  checks.environment = {
    nodeEnv: env.nodeEnv,
    port: env.port,
    databaseUrlSet: Boolean(env.databaseUrl),
    jwtSecretSet: Boolean(env.jwtSecret),
    allRequiredVarsLoaded: Object.values(envVarsStatus).every((v) => v),
    requiredVars: envVarsStatus,
  };

  // Determine overall health status
  const isHealthy =
    checks.database &&
    (checks.database as Record<string, unknown>).status === "connected" &&
    (checks.environment as Record<string, unknown>).allRequiredVarsLoaded;

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "healthy" : "degraded",
    ...checks,
  });
});

// =============================
// @route   GET /health/db
// @desc    Database connectivity check
// @access  Public
// =============================
healthRouter.get("/db", async (_req, res) => {
  try {
    const startTime = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const responseTime = Date.now() - startTime;

    res.status(200).json({
      status: "connected",
      message: "Database connection successful",
      responseTime: `${responseTime}ms`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "disconnected",
      message: "Database connection failed",
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    });
  }
});

// =============================
// @route   GET /health/env
// @desc    Environment variables check
// @access  Public
// =============================
healthRouter.get("/env", (_req, res) => {
  const envStatus = {
    NODE_ENV: Boolean(process.env.NODE_ENV),
    PORT: Boolean(process.env.PORT),
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    JWT_SECRET: Boolean(process.env.JWT_SECRET),
  };

  const allLoaded = Object.values(envStatus).every((v) => v);

  res.status(allLoaded ? 200 : 400).json({
    status: allLoaded ? "loaded" : "incomplete",
    message: allLoaded
      ? "All required environment variables are loaded"
      : "Some environment variables are missing",
    variables: envStatus,
    timestamp: new Date().toISOString(),
  });
});
