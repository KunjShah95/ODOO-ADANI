import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { reportController } from "../controllers/report.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get(
  "/eco-history",
  asyncHandler((req: Request, res: Response) => reportController.ecoHistory(req, res))
);

router.get(
  "/product-versions",
  asyncHandler((req: Request, res: Response) => reportController.productVersions(req, res))
);

router.get(
  "/bom-changes",
  asyncHandler((req: Request, res: Response) => reportController.bomChanges(req, res))
);

router.get(
  "/archived",
  asyncHandler((req: Request, res: Response) => reportController.archived(req, res))
);

router.get(
  "/active-matrix",
  asyncHandler((req: Request, res: Response) => reportController.activeMatrix(req, res))
);

router.get(
  "/eco-by-stage",
  asyncHandler((req: Request, res: Response) => reportController.ecoByStage(req, res))
);

export default router;