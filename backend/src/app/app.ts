// src/app/app.ts

import express from "express";
import cors from "cors";
import { HTTP_CONFIG } from "../config/http.config.js";
import { errorHandler } from "../middleware/error-handler.middleware.js";

export const app = express();

app.use(cors());
app.use(express.json({ limit: HTTP_CONFIG.jsonLimit }));

app.get("/health", (_req, res) => res.send("OK"));

app.use(errorHandler);
