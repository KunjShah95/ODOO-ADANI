import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { ApprovalRuleUpsert } from "../types/approval-rule.types.js";

export class ApprovalRuleService {
  async listRules() {
    return prisma.approvalRule.findMany({ orderBy: [{ ecoType: "asc" }, { stage: "asc" }] });
  }

  async upsertRule(data: ApprovalRuleUpsert) {
    const rule = await prisma.approvalRule.upsert({
      where: {
        ecoType_stage: {
          ecoType: data.ecoType as any,
          stage: data.stage as any,
        },
      },
      update: { mandatoryApprovers: data.mandatoryApprovers },
      create: {
        ecoType: data.ecoType as any,
        stage: data.stage as any,
        mandatoryApprovers: data.mandatoryApprovers,
      },
    });

    return rule;
  }

  async getRule(ecoType: string, stage: string) {
    const rule = await prisma.approvalRule.findUnique({
      where: {
        ecoType_stage: {
          ecoType: ecoType as any,
          stage: stage as any,
        },
      },
    });
    if (!rule) {
      throw new AppError("Approval rule not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
    }
    return rule;
  }
}

export const approvalRuleService = new ApprovalRuleService();