// src/routes/report.routes.ts

import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { reportService } from "../services/report.service.js";

const router = Router();

router.use(authenticateToken);

router.get(
    "/eco-history",
    asyncHandler(async (req: Request, res: Response) => {
        const history = await reportService.ecoHistory();
        res.json(history);
    })
);

router.get(
    "/product-versions",
    asyncHandler(async (req: Request, res: Response) => {
        const versions = await reportService.productVersions();
        res.json(versions);
    })
);

router.get(
    "/bom-changes",
    asyncHandler(async (req: Request, res: Response) => {
        const changes = await reportService.bomChanges();
        res.json(changes);
    })
);

router.get(
    "/archived-items",
    asyncHandler(async (req: Request, res: Response) => {
        const archived = await reportService.archivedItems();
        res.json(archived);
    })
);

router.get(
    "/active-matrix",
    asyncHandler(async (req: Request, res: Response) => {
        const matrix = await reportService.activeMatrix();
        res.json(matrix);
    })
);

router.get(
    "/eco-by-stage",
    asyncHandler(async (req: Request, res: Response) => {
        const counts = await reportService.ecoByStage();
        res.json(counts);
    })
);

export default router;
