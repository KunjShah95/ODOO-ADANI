// src/types/stage.types.ts

import { z } from "zod";

export const StageConfigCreateSchema = z.object({
    stageName: z.string().min(1),
    sequence: z.number().int().min(0),
    approvalRequired: z.boolean().optional().default(true),
    approverRole: z.string().optional(),
});

export const StageConfigUpdateSchema = z.object({
    stageName: z.string().min(1).optional(),
    sequence: z.number().int().min(0).optional(),
    approvalRequired: z.boolean().optional(),
    approverRole: z.string().nullable().optional(),
});

export const StageReorderSchema = z.object({
    stages: z.array(
        z.object({
            id: z.string(),
            sequence: z.number().int().min(0),
        })
    ),
});

export type StageConfigCreate = z.infer<typeof StageConfigCreateSchema>;
export type StageConfigUpdate = z.infer<typeof StageConfigUpdateSchema>;
export type StageReorder = z.infer<typeof StageReorderSchema>;
