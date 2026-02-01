// src/types/approval-rule.types.ts

import { z } from "zod";

export const ApprovalRuleUpsertSchema = z.object({
    ecoType: z.string(),
    stage: z.string(),
    mandatoryApprovers: z.number().int().min(1),
});

export type ApprovalRuleUpsert = z.infer<typeof ApprovalRuleUpsertSchema>;
