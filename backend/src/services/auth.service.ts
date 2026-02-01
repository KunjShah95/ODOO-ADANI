import{prisma} from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
import jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";
import { env } from "../config/envconfig.js";

export class AuthService {
  // In-memory revoked refresh tokens (non-persistent). For production, use a DB or cache.
  private revokedRefreshTokens = new Set<string>();

  private generateAccessToken(user: { id: string; email: string; role: string }) {
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      { expiresIn: "24h" }
    );
  }

  private generateRefreshToken(user: { id: string; email: string; role: string }) {
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }
    return jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      { expiresIn: "7d" }
    );
  }

  async signup(username: string, email: string, password: string, role: string = "ENGINEER") {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw Errors.EmailAlreadyExists; // Ensure this error exists or use a generic one
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            email,
            passwordHash,
            name: username,
            role: role as any, // Use role from signup
        }
    });

    const token = this.generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = this.generateRefreshToken({ id: user.id, email: user.email, role: user.role });
    
     return {
      token,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw Errors.InvalidCredentials;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw Errors.InvalidCredentials;
    }
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }
     const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      { expiresIn: "24h" }
    );

     return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw Errors.MissingRefreshToken;
    }

    if (this.revokedRefreshTokens.has(refreshToken)) {
      throw Errors.RefreshTokenRevoked;
    }

    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }

    let payload: any;
    try {
      payload = jwt.verify(refreshToken, env.jwtSecret);
    } catch (err) {
      throw Errors.InvalidRefreshToken;
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      throw Errors.UserNotFound;
    }

    const newAccessToken = this.generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const newRefreshToken = this.generateRefreshToken({ id: user.id, email: user.email, role: user.role });

    return {
      token: newAccessToken,
      refreshToken: newRefreshToken,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }

  async logout(refreshToken?: string) {
    if (refreshToken) {
      // Add to revoked set — non-persistent
      this.revokedRefreshTokens.add(refreshToken);
    }

    return { success: true };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw Errors.UserNotFound;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async refreshToken(userId: string, email: string, role: string) {
    // Verify user still exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user) {
      throw Errors.UserNotFound;
    }

    // Generate new token
    if (!env.jwtSecret) {
      throw new Error("JWT_SECRET environment variable is not configured");
    }
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      { expiresIn: "24h" }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}

export const authService = new AuthService();