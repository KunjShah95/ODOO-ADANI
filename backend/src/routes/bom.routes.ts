// src/routes/bom.routes.ts

import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { bomController } from "../controllers/bom.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);

router.post(
    "/",
    asyncHandler((req: Request, res: Response) => bomController.createBOM(req, res))
);
router.get(
    "/",
    asyncHandler((req: Request, res: Response) => bomController.listBOMs(req, res))
);
router.get(
    "/:id",
    asyncHandler((req: Request, res: Response) => bomController.getBOMById(req, res))
);
router.get(
    "/product/:productId",
    asyncHandler((req: Request, res: Response) => bomController.getBOMsByProduct(req, res))
);
router.patch(
    "/:id",
    asyncHandler((req: Request, res: Response) => bomController.updateBOM(req, res))
);
router.delete(
    "/:id",
    asyncHandler((req: Request, res: Response) => bomController.deleteBOM(req, res))
);
router.get(
    "/:id/components",
    asyncHandler((req: Request, res: Response) => bomController.getBOMComponents(req, res))
);
router.get(
    "/:id/operations",
    asyncHandler((req: Request, res: Response) => bomController.getBOMOperations(req, res))
);

export default router;
