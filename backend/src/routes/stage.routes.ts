// src/routes/stage.routes.ts

import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { stageService } from "../services/stage.service.js";
import {
    StageConfigCreateSchema,
    StageConfigUpdateSchema,
    StageReorderSchema,
} from "../types/stage.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

const router = Router();

router.use(authenticateToken);

router.get(
    "/",
    asyncHandler(async (req: Request, res: Response) => {
        const configs = await stageService.listConfigs();
        res.json(configs);
    })
);

router.post(
    "/",
    asyncHandler(async (req: Request, res: Response) => {
        const validation = StageConfigCreateSchema.safeParse(req.body);
        if (!validation.success) {
            return res
                .status(HTTP_STATUS.BAD_REQUEST)
                .json({ errors: formatZodError(validation.error) });
        }
        const config = await stageService.createConfig(validation.data);
        res.status(HTTP_STATUS.CREATED).json(config);
    })
);

router.patch(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
        const validation = StageConfigUpdateSchema.safeParse(req.body);
        if (!validation.success) {
            return res
                .status(HTTP_STATUS.BAD_REQUEST)
                .json({ errors: formatZodError(validation.error) });
        }
        const config = await stageService.updateConfig(String(req.params.id), validation.data);
        res.json(config);
    })
);

router.delete(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
        const result = await stageService.deleteConfig(String(req.params.id));
        res.json(result);
    })
);

router.post(
    "/reorder",
    asyncHandler(async (req: Request, res: Response) => {
        const validation = StageReorderSchema.safeParse(req.body);
        if (!validation.success) {
            return res
                .status(HTTP_STATUS.BAD_REQUEST)
                .json({ errors: formatZodError(validation.error) });
        }
        const configs = await stageService.reorderStages(validation.data);
        res.json(configs);
    })
);

export default router;
