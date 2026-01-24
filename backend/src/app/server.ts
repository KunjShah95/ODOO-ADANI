// src/app/server.ts

import "dotenv/config";
import { app } from "./app.js";
import { env } from "../config/envconfig.js";

// 🟦 PERN
import { prisma } from "../db/prisma.js";

// 🟩 MERN
// import { connectMongo } from "../db/mongo.js";

async function start() {
  if (env.databaseUrl) {
    await prisma.$connect();
  }

  // if (env.mongoUri) {
  //   await connectMongo(env.mongoUri);
  // }

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

start();
