import { z } from "zod";

export const StageConfigCreateSchema = z.object({
  stageName: z.string().min(2, "Stage name is required"),
  sequence: z.number().int().positive("Sequence must be a positive integer"),
  approvalRequired: z.boolean().default(true),
  approverRole: z.enum(["ENGINEER", "APPROVER", "ADMIN", "OPERATIONS"]).optional().nullable(),
});

export const StageConfigUpdateSchema = z.object({
  stageName: z.string().min(2).optional(),
  sequence: z.number().int().positive().optional(),
  approvalRequired: z.boolean().optional(),
  approverRole: z.enum(["ENGINEER", "APPROVER", "ADMIN", "OPERATIONS"]).optional().nullable(),
});

export const StageReorderSchema = z.object({
  stages: z
    .array(
      z.object({
        id: z.string().min(1, "Stage id is required"),
        sequence: z.number().int().positive("Sequence must be a positive integer"),
      })
    )
    .min(1, "At least one stage is required"),
});

export type StageConfigCreate = z.infer<typeof StageConfigCreateSchema>;
export type StageConfigUpdate = z.infer<typeof StageConfigUpdateSchema>;
export type StageReorder = z.infer<typeof StageReorderSchema>;