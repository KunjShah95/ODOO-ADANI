import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { CreateECO, UpdateECO } from "../types/eco.types.js";
import { EcoStage } from "@prisma/client";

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

    return eco;
  }

  async listECOs() {
    return await prisma.eco.findMany({
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: true,
      },
      orderBy: { createdAt: "desc" },
    });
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

    return updated;
  }

  async approveECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);

    // Get user role
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError(
        "User not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    // Determine next stage
    const nextStage = this.getNextStage(eco.currentStage);
    if (!nextStage) {
      throw new AppError(
        "ECO is already in final stage",
        HTTP_STATUS.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR
      );
    }

    // Create approval record
    await prisma.ecoApproval.create({
      data: {
        ecoId,
        approverId: userId,
        stage: nextStage,
        notes: notes,
        status: "APPROVED",
      },
    });

    // Update ECO stage
    const updated = await prisma.eco.update({
      where: { id: ecoId },
      data: { currentStage: nextStage },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: { include: { approver: true } },
      },
    });

    // If final stage, activate version (optional enhancement)
    if (nextStage === EcoStage.DONE) {
      await this.activateVersion(updated);
    }

    return updated;
  }

  async rejectECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);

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

  async getECOsByStage(stage: EcoStage) {
    return await prisma.eco.findMany({
      where: { currentStage: stage },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async generateDiff(ecoId: string) {
    const eco = await this.getECOById(ecoId);

    if (eco.ecoType === "PRODUCT" && eco.product) {
      const oldVersion = eco.product.versions[eco.product.versions.length - 1];
      const changes = eco.changesData as any;

      return {
        type: "PRODUCT",
        changes: {
          salePrice: {
            old: oldVersion?.salePrice,
            new: changes?.salePrice,
            changed: oldVersion?.salePrice !== changes?.salePrice,
          },
          costPrice: {
            old: oldVersion?.costPrice,
            new: changes?.costPrice,
            changed: oldVersion?.costPrice !== changes?.costPrice,
          },
        },
      };
    }

    if (eco.ecoType === "BOM" && eco.bom) {
      return {
        type: "BOM",
        components: eco.bom.components,
        operations: eco.bom.operations,
      };
    }

    return null;
  }

  private getNextStage(currentStage: EcoStage): EcoStage | null {
    const stageSequence = {
      [EcoStage.NEW]: EcoStage.APPROVAL_1,
      [EcoStage.APPROVAL_1]: EcoStage.APPROVAL_2,
      [EcoStage.APPROVAL_2]: EcoStage.DONE,
      [EcoStage.DONE]: null,
    };

    return stageSequence[currentStage];
  }

  private async activateVersion(eco: any) {
    // Optional version activation logic
    // Can be implemented based on your needs
  }
}

export const ecoService = new ECOService();
