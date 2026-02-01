import { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { LoginSchema, RefreshTokenSchema, SignupSchema } from "../types/auth.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import jwt from "jsonwebtoken";
import { env } from "../config/envconfig.js";
import { Errors } from "../errors/common-errors.js";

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



  async signup(req: Request, res: Response) {
    const validation = SignupSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const result = await authService.signup(
      validation.data.username,
      validation.data.email,
      validation.data.password,
      validation.data.role
    );

    res.status(HTTP_STATUS.CREATED).json(result);
  }

  async getMe(req: Request, res: Response) {
    if (!req.userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: "Unauthorized" });
    }
    const user = await authService.getMe(req.userId);
    res.json(user);
  }

  async refresh(req: Request, res: Response) {
    // Validate request body if token is provided there
    const bodyValidation = RefreshTokenSchema.safeParse(req.body);

    // Token can be in Authorization header or request body
    const tokenFromHeader = req.headers.authorization?.split(" ")[1];
    const tokenFromBody = bodyValidation.success ? bodyValidation.data.token : undefined;
    const token = tokenFromHeader || tokenFromBody;

    if (!token) {
      if (!bodyValidation.success) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ errors: formatZodError(bodyValidation.error) });
      }
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: "No token provided" });
    }

    try {
      if (!env.jwtSecret) {
        throw new Error("JWT_SECRET environment variable is not configured");
      }
      // Allow expired tokens to be refreshed (ignoreExpiration: true)
      // but still verify the signature is valid
      const decoded = jwt.verify(token, env.jwtSecret, {
        ignoreExpiration: true,
      }) as any;

      const result = await authService.refreshToken(
        decoded.userId,
        decoded.email,
        decoded.role
      );

      res.json(result);
    } catch (err) {
      throw Errors.InvalidToken;
    }
  }

  async logout(req: Request, res: Response) {
    const result = await authService.logout();
    res.json(result);
  }
}

export const authController = new AuthController();