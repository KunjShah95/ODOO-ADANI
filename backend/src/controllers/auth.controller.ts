import { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { LoginSchema } from "../types/auth.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import jwt from "jsonwebtoken";
import { env } from "../config/envconfig.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";

export class AuthController {
  async login(req: Request, res: Response) {
    const validation = LoginSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const result = await authService.login(
      validation.data.email,
      validation.data.password
    );

    res.json(result);
  }

  async getMe(req: Request, res: Response) {
    const user = await authService.getMe(req.userId!);
    res.json(user);
  }

  async refresh(req: Request, res: Response) {
    // Token should be in Authorization header
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      throw new AppError(
        "No token provided",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }

    try {
      // Allow expired tokens to be refreshed (ignoreExpiration: true)
      // but still verify the signature is valid
      const decoded = jwt.verify(token, env.jwtSecret || "secret", {
        ignoreExpiration: true,
      }) as any;

      const result = await authService.refreshToken(
        decoded.userId,
        decoded.email,
        decoded.role
      );

      res.json(result);
    } catch (err) {
      throw new AppError(
        "Invalid token",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }
  }

  async logout(req: Request, res: Response) {
    const refreshTokenFromAuthHeader = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : undefined;

    const refreshToken =
      typeof (req.body as any)?.refreshToken === "string"
        ? (req.body as any).refreshToken
        : refreshTokenFromAuthHeader;

    const result = await authService.logout(refreshToken);
    return res.status(200).json(result);
  }
}

export const authController = new AuthController();