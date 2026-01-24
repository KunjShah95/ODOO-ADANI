import { z } from "zod";
import { EcoType, EcoStage } from "@prisma/client";

export const CreateECOSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  ecoType: z.enum(["PRODUCT", "BOM"]),
  productId: z.string().optional(),
  bomId: z.string().optional(),
  versionUpdate: z.boolean().default(false),
  changesData: z.record(z.string(), z.any()).optional(),
});

export const UpdateECOSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().optional(),
  changesData: z.record(z.string(), z.any()).optional(),
});

export const ApproveECOSchema = z.object({
  notes: z.string().optional(),
});

export type CreateECO = z.infer<typeof CreateECOSchema>;
export type UpdateECO = z.infer<typeof UpdateECOSchema>;
export type ApproveECO = z.infer<typeof ApproveECOSchema>;