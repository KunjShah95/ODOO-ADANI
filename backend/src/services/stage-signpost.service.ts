/**
 * Stage Signpost Engine
 * -----------------------
 * Enforces role-based stage progression for ECO approval workflow.
 * Validates whether a user can approve/progress an ECO to the next stage.
 */

import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { EcoStage, UserRole } from "@prisma/client";

export interface ProgressionResult {
    allowed: boolean;
    nextStage: EcoStage | null;
    reason?: string;
    currentStage: EcoStage;
    requiredRole?: UserRole;
}

export interface StageConfig {
    stageName: string;
    sequence: number;
    approvalRequired: boolean;
    approverRole: UserRole | null;
}

// Default stage sequence (fallback if no config in DB)
const DEFAULT_STAGE_SEQUENCE: Record<EcoStage, EcoStage | null> = {
    [EcoStage.NEW]: EcoStage.APPROVAL_1,
    [EcoStage.APPROVAL_1]: EcoStage.APPROVAL_2,
    [EcoStage.APPROVAL_2]: EcoStage.DONE,
    [EcoStage.DONE]: null,
};

// Default role requirements per stage
const DEFAULT_STAGE_ROLES: Partial<Record<EcoStage, UserRole[]>> = {
    [EcoStage.NEW]: [UserRole.ENGINEER, UserRole.ADMIN],
    [EcoStage.APPROVAL_1]: [UserRole.APPROVER, UserRole.ADMIN],
    [EcoStage.APPROVAL_2]: [UserRole.APPROVER, UserRole.ADMIN],
    [EcoStage.DONE]: [],
};

export class StageSignpostService {
    /**
     * Check if a user can progress an ECO to the next stage
     */
    async canProgress(ecoId: string, userId: string): Promise<ProgressionResult> {
        // Fetch ECO data
        const eco = await prisma.eco.findUnique({
            where: { id: ecoId },
            include: { approvals: true },
        });

        if (!eco) {
            throw new AppError("ECO not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        // Fetch user data
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new AppError("User not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const currentStage = eco.currentStage;

        // ECO already completed
        if (currentStage === EcoStage.DONE) {
            return {
                allowed: false,
                nextStage: null,
                currentStage,
                reason: "ECO is already in final DONE stage",
            };
        }

        // Determine next stage from config or fallback
        const stageConfig = await this.getStageConfigForProgression(currentStage);
        const nextStage = stageConfig?.nextStage || DEFAULT_STAGE_SEQUENCE[currentStage];

        if (!nextStage) {
            return {
                allowed: false,
                nextStage: null,
                currentStage,
                reason: "No progression path from current stage",
            };
        }

        // Check approval requirements for next stage
        const nextStageConfig = await this.getStageConfigByName(nextStage);

        // Validate user role
        const allowedRoles = nextStageConfig?.approverRole
            ? [nextStageConfig.approverRole, UserRole.ADMIN]
            : DEFAULT_STAGE_ROLES[nextStage] || [UserRole.ADMIN];

        if (!allowedRoles.includes(user.role)) {
            return {
                allowed: false,
                nextStage,
                currentStage,
                reason: `User role '${user.role}' cannot approve to stage '${nextStage}'`,
                requiredRole: nextStageConfig?.approverRole || undefined,
            };
        }

        // Check if user already approved at this stage (prevent double-approval)
        const existingApproval = eco.approvals.find(
            (a) => a.approverId === userId && a.stage === nextStage && a.status === "APPROVED"
        );

        if (existingApproval) {
            return {
                allowed: false,
                nextStage,
                currentStage,
                reason: "User has already approved this ECO at this stage",
            };
        }

        // Check mandatory approvers requirement
        const approvalRule = await this.getApprovalRule(eco.ecoType, nextStage);
        if (approvalRule) {
            const approvedCount = eco.approvals.filter(
                (a) => a.stage === currentStage && a.status === "APPROVED"
            ).length;

            // If we need more approvals at current stage before progressing
            if (approvedCount + 1 < approvalRule.mandatoryApprovers) {
                return {
                    allowed: true, // Can approve but won't progress yet
                    nextStage: currentStage, // Stay at current stage until enough approvals
                    currentStage,
                    reason: `Need ${approvalRule.mandatoryApprovers - approvedCount - 1} more approval(s) before progression`,
                };
            }
        }

        return {
            allowed: true,
            nextStage,
            currentStage,
        };
    }

    /**
     * Determine if a stage is the final stage
     */
    isFinalStage(stage: EcoStage): boolean {
        return stage === EcoStage.DONE;
    }

    /**
     * Get next stage in sequence
     */
    getNextStage(currentStage: EcoStage): EcoStage | null {
        return DEFAULT_STAGE_SEQUENCE[currentStage];
    }

    /**
     * Get stage config for progression (includes next stage info)
     */
    private async getStageConfigForProgression(currentStage: EcoStage): Promise<{
        nextStage: EcoStage | null;
        approvalRequired: boolean;
        approverRole: UserRole | null;
    } | null> {
        // Find current stage config
        const currentConfig = await prisma.stageConfig.findFirst({
            where: { stageName: currentStage },
        });

        if (!currentConfig) {
            return null;
        }

        // Find next stage by sequence
        const nextConfig = await prisma.stageConfig.findFirst({
            where: { sequence: currentConfig.sequence + 1 },
        });

        return {
            nextStage: nextConfig?.stageName as EcoStage | null,
            approvalRequired: currentConfig.approvalRequired,
            approverRole: currentConfig.approverRole,
        };
    }

    /**
     * Get stage config by name
     */
    private async getStageConfigByName(stage: EcoStage): Promise<StageConfig | null> {
        const config = await prisma.stageConfig.findFirst({
            where: { stageName: stage },
        });

        if (!config) {
            return null;
        }

        return {
            stageName: config.stageName,
            sequence: config.sequence,
            approvalRequired: config.approvalRequired,
            approverRole: config.approverRole,
        };
    }

    /**
     * Get approval rule for ECO type and stage
     */
    private async getApprovalRule(ecoType: string, stage: EcoStage) {
        return await prisma.approvalRule.findFirst({
            where: {
                ecoType: ecoType as any,
                stage,
            },
        });
    }

    /**
     * Validate role can perform action at stage
     */
    validateRoleForStage(userRole: UserRole, stage: EcoStage): boolean {
        const allowedRoles = DEFAULT_STAGE_ROLES[stage] || [];
        return allowedRoles.includes(userRole) || userRole === UserRole.ADMIN;
    }
}

export const stageSignpostService = new StageSignpostService();
