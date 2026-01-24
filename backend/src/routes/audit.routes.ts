import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { auditController } from "../controllers/audit.controller.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken, authorizeRole("ADMIN", "APPROVER"));

router.get(
  "/",
  asyncHandler((req: Request, res: Response) => auditController.list(req, res))
);

router.get(
  "/entity/:type/:id",
  asyncHandler((req: Request, res: Response) => auditController.history(req, res))
);

router.get(
  "/export",
  asyncHandler((req: Request, res: Response) => auditController.export(req, res))
);

export default router;