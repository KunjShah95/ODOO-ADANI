import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authController } from "../controllers/auth.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", asyncHandler((req: Request, res: Response) => authController.signup(req, res)));
router.post("/login", asyncHandler((req: Request, res: Response) => authController.login(req, res)));
router.post("/refresh", asyncHandler((req: Request, res: Response) => authController.refresh(req, res)));
router.post("/logout", authenticateToken, asyncHandler((req: Request, res: Response) => authController.logout(req, res)));
router.get("/me", authenticateToken, asyncHandler((req: Request, res: Response) => authController.getMe(req, res)));

export default router;