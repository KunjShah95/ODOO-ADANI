// src/app/server.ts

import "dotenv/config";
import { app } from "./app.js";
import { env } from "../config/envconfig.js";

import { prisma } from "../db/prisma.js";



async function start() {
  if (env.databaseUrl) {
    await prisma.$connect();
  }



  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start();
