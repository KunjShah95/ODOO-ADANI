import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { stageController } from "../controllers/stage.controller.js";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken, authorizeRole("ADMIN"));

router.get(
  "/config",
  asyncHandler((req: Request, res: Response) => stageController.list(req, res))
);

router.post(
  "/config",
  asyncHandler((req: Request, res: Response) => stageController.create(req, res))
);

router.patch(
  "/config/:id",
  asyncHandler((req: Request, res: Response) => stageController.update(req, res))
);

router.delete(
  "/config/:id",
  asyncHandler((req: Request, res: Response) => stageController.remove(req, res))
);

router.post(
  "/reorder",
  asyncHandler((req: Request, res: Response) => stageController.reorder(req, res))
);

export default router;