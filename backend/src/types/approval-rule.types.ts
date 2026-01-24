import { z } from "zod";

export const ApprovalRuleUpsertSchema = z.object({
  ecoType: z.enum(["PRODUCT", "BOM"]),
  stage: z.enum(["NEW", "APPROVAL_1", "APPROVAL_2", "DONE"]),
  mandatoryApprovers: z.number().int().positive("mandatoryApprovers must be >=1"),
});

export type ApprovalRuleUpsert = z.infer<typeof ApprovalRuleUpsertSchema>;