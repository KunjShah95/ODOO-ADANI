import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { approvalRuleController } from "../controllers/approval-rule.controller.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken, authorizeRole("APPROVER", "ADMIN"));

router.get(
  "/rules",
  asyncHandler((req: Request, res: Response) => approvalRuleController.list(req, res))
);

router.patch(
  "/rules",
  asyncHandler((req: Request, res: Response) => approvalRuleController.upsert(req, res))
);

export default router;