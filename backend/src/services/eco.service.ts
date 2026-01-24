import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { CreateECO, UpdateECO } from "../types/eco.types.js";
import { EcoStage, AuditEntityType } from "@prisma/client";
import { stageSignpostService } from "./stage-signpost.service.js";
import { versionActivationService } from "./version-activation.service.js";
import { diffEngineService } from "./diff-engine.service.js";
import { auditLoggerService } from "./audit-logger.service.js";

export class ECOService {
  async createECO(data: CreateECO, userId: string) {
    // Validate product or BOM exists
    if (data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: data.productId },
      });
      if (!product) {
        throw new AppError(
          "Product not found",
          HTTP_STATUS.NOT_FOUND,
          ErrorCode.NOT_FOUND
        );
      }
    }

    if (data.bomId) {
      const bom = await prisma.bom.findUnique({
        where: { id: data.bomId },
      });
      if (!bom) {
        throw new AppError(
          "BOM not found",
          HTTP_STATUS.NOT_FOUND,
          ErrorCode.NOT_FOUND
        );
      }
    }

    const eco = await prisma.eco.create({
      data: {
        title: data.title,
        description: data.description,
        ecoType: data.ecoType as any,
        productId: data.productId,
        bomId: data.bomId,
        versionUpdate: data.versionUpdate,
        changesData: data.changesData,
        currentStage: EcoStage.NEW,
        createdBy: userId,
      },
      include: {
        product: true,
        bom: {
          include: {
            components: { include: { componentProduct: true } },
            operations: true,
          },
        },
        user: true,
        approvals: true,
      },
    });

    // Audit log for ECO creation
    await auditLoggerService.logCreate(AuditEntityType.ECO, eco.id, userId, {
      title: eco.title,
      ecoType: eco.ecoType,
      productId: eco.productId,
      bomId: eco.bomId,
      stage: eco.currentStage,
    });

    return eco;
  }

  async listECOs(options?: { page?: number; pageSize?: number }) {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 25;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.eco.findMany({
        include: {
          product: true,
          bom: true,
          user: true,
          approvals: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.eco.count(),
    ]);

    return {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      items,
    };
  }

  async getECOById(ecoId: string) {
    const eco = await prisma.eco.findUnique({
      where: { id: ecoId },
      include: {
        product: { include: { versions: true } },
        bom: {
          include: {
            components: { include: { componentProduct: true } },
            operations: true,
          },
        },
        user: true,
        approvals: { include: { approver: true } },
      },
    });

    if (!eco) {
      throw new AppError(
        "ECO not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    return eco;
  }

  async updateECO(ecoId: string, data: UpdateECO, userId: string) {
    const eco = await this.getECOById(ecoId);

    // Only allow updates if in NEW stage and created by user
    if (eco.currentStage !== EcoStage.NEW) {
      throw new AppError(
        "Can only update ECOs in NEW stage",
        HTTP_STATUS.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR
      );
    }

    if (eco.createdBy !== userId) {
      throw new AppError(
        "Cannot update other users' ECOs",
        HTTP_STATUS.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED
      );
    }

    const oldData = {
      title: eco.title,
      description: eco.description,
      changesData: eco.changesData,
    };

    const updated = await prisma.eco.update({
      where: { id: ecoId },
      data: {
        title: data.title || eco.title,
        description: data.description,
        changesData: data.changesData || eco.changesData || undefined,
      },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: true,
      },
    });

    // Audit log for update
    await auditLoggerService.logUpdate(AuditEntityType.ECO, ecoId, userId, oldData, {
      title: updated.title,
      description: updated.description,
      changesData: "[Changes Data Updated]",
    });

    return updated;
  }

  async approveECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);

    // Use Stage Signpost Engine to validate progression
    const progressResult = await stageSignpostService.canProgress(ecoId, userId);

    if (!progressResult.allowed) {
      throw new AppError(
        progressResult.reason || "Cannot progress ECO",
        HTTP_STATUS.FORBIDDEN,
        ErrorCode.UNAUTHORIZED
      );
    }

    const fromStage = eco.currentStage;
    const toStage = progressResult.nextStage!;

    // Create approval record
    await prisma.ecoApproval.create({
      data: {
        ecoId,
        approverId: userId,
        stage: toStage,
        notes: notes,
        status: "APPROVED",
      },
    });

    // Update ECO stage
    const updated = await prisma.eco.update({
      where: { id: ecoId },
      data: { currentStage: toStage },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: { include: { approver: true } },
      },
    });

    // Audit log for approval
    await auditLoggerService.logApprove(ecoId, userId, {
      fromStage,
      toStage,
      notes,
    });

    // If final stage, activate version using Version Activation Transaction
    if (stageSignpostService.isFinalStage(toStage)) {
      await versionActivationService.activateVersion(
        {
          id: eco.id,
          ecoType: eco.ecoType,
          productId: eco.productId,
          bomId: eco.bomId,
          changesData: eco.changesData,
          versionUpdate: eco.versionUpdate,
        },
        userId
      );
    }

    return updated;
  }

  async rejectECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);
    const stage = eco.currentStage;

    // Create rejection approval record
    await prisma.ecoApproval.create({
      data: {
        ecoId,
        approverId: userId,
        stage: eco.currentStage,
        notes: notes || "ECO rejected",
        status: "REJECTED",
      },
    });

    // Reset to NEW stage
    const updated = await prisma.eco.update({
      where: { id: ecoId },
      data: { currentStage: EcoStage.NEW },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: { include: { approver: true } },
      },
    });

    // Audit log for rejection
    await auditLoggerService.logReject(ecoId, userId, {
      stage,
      notes,
    });

    return updated;
  }

  async getECOApprovalHistory(ecoId: string) {
    await this.getECOById(ecoId);

    return await prisma.ecoApproval.findMany({
      where: { ecoId },
      include: { approver: true },
      orderBy: { createdAt: "asc" },
    });
  }

  async getECOsByProduct(productId: string) {
    return await prisma.eco.findMany({
      where: { productId },
      include: {
        user: true,
        approvals: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getECOsByStage(stage: EcoStage, options?: { page?: number; pageSize?: number }) {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 25;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.eco.findMany({
        where: { currentStage: stage },
        include: {
          product: true,
          bom: true,
          user: true,
          approvals: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.eco.count({ where: { currentStage: stage } }),
    ]);

    return {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      items,
    };
  }

  /**
   * Generate diff using the Diff Engine
   */
  async generateDiff(ecoId: string) {
    return await diffEngineService.generateDiff(ecoId);
  }

  /**
   * Generate side-by-side comparison
   */
  async generateComparison(ecoId: string) {
    return await diffEngineService.generateComparison(ecoId);
  }

  /**
   * Check if user can approve ECO (uses Stage Signpost)
   */
  async canUserApprove(ecoId: string, userId: string) {
    return await stageSignpostService.canProgress(ecoId, userId);
  }
}

export const ecoService = new ECOService();
