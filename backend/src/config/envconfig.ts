// src/config/envconfig.ts

import { getEnv } from "./get-env.js";

export const env = {
  nodeEnv: getEnv("NODE_ENV"),
  port: Number(getEnv("PORT")),

  // 🟦 PERN
  databaseUrl: process.env.DATABASE_URL,

  // 🟩 MERN
  mongoUri: process.env.MONGODB_URI,

  jwtSecret: process.env.JWT_SECRET
};
