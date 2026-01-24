import{prisma} from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import jwt from "jsonwebtoken";
import * as bcrypt from "bcrypt";
import { env } from "../config/envconfig.js";

export class AuthService {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError(
        "Invalid email or password",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError(
        "Invalid email or password",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );    
    }
     const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret || "secret",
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

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new AppError(
        "User not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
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
      throw new AppError(
        "User not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    // Generate new token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret || "secret",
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

  async logout() {
    // Since we're using stateless JWT tokens, logout is handled client-side
    // by removing the token. This endpoint just confirms the logout request.
    return { message: "Logged out successfully" };
  }
}

export const authService = new AuthService();