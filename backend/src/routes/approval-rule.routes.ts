// src/routes/approval-rule.routes.ts

import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { approvalRuleService } from "../services/approval-rule.service.js";
import { ApprovalRuleUpsertSchema } from "../types/approval-rule.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

const router = Router();

router.use(authenticateToken);

router.get(
    "/",
    asyncHandler(async (req: Request, res: Response) => {
        const rules = await approvalRuleService.listRules();
        res.json(rules);
    })
);

router.post(
    "/",
    asyncHandler(async (req: Request, res: Response) => {
        const validation = ApprovalRuleUpsertSchema.safeParse(req.body);
        if (!validation.success) {
            return res
                .status(HTTP_STATUS.BAD_REQUEST)
                .json({ errors: formatZodError(validation.error) });
        }
        const rule = await approvalRuleService.upsertRule(validation.data);
        res.status(HTTP_STATUS.CREATED).json(rule);
    })
);

router.get(
    "/:ecoType/:stage",
    asyncHandler(async (req: Request, res: Response) => {
        const rule = await approvalRuleService.getRule(
            String(req.params.ecoType),
            String(req.params.stage)
        );
        res.json(rule);
    })
);

export default router;
