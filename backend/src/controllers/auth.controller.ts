import { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { LoginSchema } from "../types/auth.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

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
    const refreshToken = req.body?.refreshToken || req.headers["x-refresh-token"] || null;

    const result = await authService.refresh(refreshToken);
    res.json(result);
  }

  async logout(req: Request, res: Response) {
    const refreshToken = req.body?.refreshToken || req.headers["x-refresh-token"] || null;

    await authService.logout(refreshToken);
    res.json({ success: true });
  }
}

export const authController = new AuthController();