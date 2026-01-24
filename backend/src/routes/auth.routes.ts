import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authController } from "../controllers/auth.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/login", asyncHandler((req: Request, res: Response) => authController.login(req, res)));
router.get("/me", authenticateToken, asyncHandler((req: Request, res: Response) => authController.getMe(req, res)));

export default router;