// src/routes/audit.routes.ts

import { Router, Request, Response } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { prisma } from "../db/prisma.js";

const router = Router();

router.use(authenticateToken);

// List audit logs with optional pagination and filters
router.get(
    "/",
    asyncHandler(async (req: Request, res: Response) => {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const entityType = req.query.entityType as string | undefined;
        const entityId = req.query.entityId as string | undefined;

        const where: any = {};
        if (entityType) where.entityType = entityType;
        if (entityId) where.entityId = entityId;

        const [audits, total] = await Promise.all([
            prisma.auditLog.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
                include: { user: { select: { id: true, email: true, name: true, role: true } } },
            }),
            prisma.auditLog.count({ where }),
        ]);

        res.json({
            data: audits,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    })
);

// Get audit log by ID
router.get(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
        const audit = await prisma.auditLog.findUnique({
            where: { id: String(req.params.id) },
            include: { user: { select: { id: true, email: true, name: true, role: true } } },
        });
        if (!audit) {
            return res.status(404).json({ error: "Audit log not found" });
        }
        res.json(audit);
    })
);

export default router;
