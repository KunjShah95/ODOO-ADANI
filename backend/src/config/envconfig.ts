// src/config/envconfig.ts
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

export const env = {
    // Server Configuration
    port: parseInt(process.env.PORT || "3001", 10),
    nodeEnv: process.env.NODE_ENV || "development",

    // Database Configuration
    databaseUrl: process.env.DATABASE_URL || "",

    // JWT Configuration
    jwtSecret: process.env.JWT_SECRET || "",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

    // CORS Configuration
    corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
};

// Validate required environment variables
export function validateEnv(): void {
    const requiredVars = ["DATABASE_URL", "JWT_SECRET"];
    const missing = requiredVars.filter((v) => !process.env[v]);

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
}
