import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { ecoController } from "../controllers/eco.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.post("/", asyncHandler((req: Request, res: Response) => ecoController.createECO(req, res)));
router.get("/", asyncHandler((req: Request, res: Response) => ecoController.listECOs(req, res)));
router.get("/:id", asyncHandler((req: Request, res: Response) => ecoController.getECOById(req, res)));
router.patch("/:id", asyncHandler((req: Request, res: Response) => ecoController.updateECO(req, res)));
router.patch("/:id/approve", asyncHandler((req: Request, res: Response) => ecoController.approveECO(req, res)));
router.patch("/:id/reject", asyncHandler((req: Request, res: Response) => ecoController.rejectECO(req, res)));
router.get("/:id/changes", asyncHandler((req: Request, res: Response) => ecoController.getChanges(req, res)));
router.get("/:id/comparison", asyncHandler((req: Request, res: Response) => ecoController.getComparison(req, res)));
router.get("/:id/can-approve", asyncHandler((req: Request, res: Response) => ecoController.canApprove(req, res)));
router.get("/:id/approval-history", asyncHandler((req: Request, res: Response) => ecoController.getApprovalHistory(req, res)));
router.get("/product/:productId", asyncHandler((req: Request, res: Response) => ecoController.getECOsByProduct(req, res)));
router.get("/by-stage/:stage", asyncHandler((req: Request, res: Response) => ecoController.getECOsByStage(req, res)));

export default router;