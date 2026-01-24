import { Request, Response } from "express";
import { approvalRuleService } from "../services/approval-rule.service.js";
import { ApprovalRuleUpsertSchema } from "../types/approval-rule.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class ApprovalRuleController {
  async list(_req: Request, res: Response) {
    const rules = await approvalRuleService.listRules();
    res.json(rules);
  }

  async upsert(req: Request, res: Response) {
    const parsed = ApprovalRuleUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(parsed.error) });
    }

    const rule = await approvalRuleService.upsertRule(parsed.data);
    res.json(rule);
  }
}

export const approvalRuleController = new ApprovalRuleController();