//backend/src/services/auth.service.ts
import { prisma } from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
import { CreateECO, UpdateECO } from "../types/eco.types.js";
import { ECOStage } from "@prisma/client";

export class ECOService {
  async createECO(data: CreateECO, userId: string) {
    // Validate product or BOM exists
    if (data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: data.productId },
      });
      if (!product) {
        throw Errors.ProductNotFound;
      }
    }

    if (data.bomId) {
      const bom = await prisma.bOM.findUnique({
        where: { id: data.bomId },
      });
      if (!bom) {
        throw Errors.BOMNotFound;
      }
    }

    const eco = await prisma.eCO.create({
      data: {
        title: data.title,
        description: data.description,
        ecoType: data.ecoType as any,
        productId: data.productId,
        bomId: data.bomId,
        versionUpdate: data.versionUpdate,
        changesData: data.changesData,
        currentStage: ECOStage.NEW,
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
    return await prisma.eCO.findMany({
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
    const eco = await prisma.eCO.findUnique({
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
      throw Errors.ECONotFound;
    }

    return eco;
  }

  async updateECO(ecoId: string, data: UpdateECO, userId: string) {
    const eco = await this.getECOById(ecoId);

    // Only allow updates if in NEW stage and created by user
    if (eco.currentStage !== ECOStage.NEW) {
      throw Errors.CanOnlyUpdateECOsInNewStage;
    }

    if (eco.createdBy !== userId) {
      throw Errors.CannotUpdateOtherUsersECOs;
    }

    const updated = await prisma.eCO.update({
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

  async submitECO(ecoId: string, userId: string) {
    const eco = await this.getECOById(ecoId);

    // Get user role
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw Errors.UserNotFound;
    }

    // Only engineers can submit ECOs
    if (user.role !== "ENGINEER") {
      throw Errors.OnlyEngineersCanSubmitECOs;
    }

    // Only allow submission if ECO is in NEW stage
    if (eco.currentStage !== ECOStage.NEW) {
      throw Errors.CanOnlySubmitECOsInNewStage;
    }

    // Only allow submission by the creator
    if (eco.createdBy !== userId) {
      throw Errors.CannotUpdateOtherUsersECOs;
    }

    // Update ECO stage to APPROVAL_1 (Pending)
    const updated = await prisma.eCO.update({
      where: { id: ecoId },
      data: { currentStage: ECOStage.APPROVAL_1 },
      include: {
        product: true,
        bom: true,
        user: true,
        approvals: { include: { approver: true } },
      },
    });

    return updated;
  }

  async approveECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);

    // Get user role
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw Errors.UserNotFound;
    }

    // Only approvers can approve ECOs
    if (user.role !== "APPROVER" && user.role !== "ADMIN") {
      throw Errors.OnlyApproversCanApproveECOs;
    }

    // Prevent self-approval
    if (eco.createdBy === userId) {
      throw new Error("ECO creators cannot approve their own ECOs");
    }

    // Only allow approval if ECO is in APPROVAL_1 stage
    if (eco.currentStage !== ECOStage.APPROVAL_1) {
      throw Errors.CanOnlyApproveECOsInApprovalStage;
    }

    // Determine next stage (APPROVAL_1 -> DONE)
    const nextStage = this.getNextStage(eco.currentStage);
    if (!nextStage) {
      throw Errors.ECOAlreadyInFinalStage;
    }

    // Create approval record with CURRENT stage (the stage being approved)
    await prisma.eCOApproval.create({
      data: {
        ecoId,
        approverId: userId,
        stage: eco.currentStage, // Use current stage, not next stage
        notes: notes,
        status: "APPROVED",
      },
    });

    // Update ECO stage
    const updated = await prisma.eCO.update({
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
    if (nextStage === ECOStage.DONE) {
      try {
        await this.activateVersion(updated);
      } catch (error) {
        console.error("Error activating version:", error);
        // Continue even if activation fails - ECO is still approved
      }
    }

    return updated;
  }

  async rejectECO(ecoId: string, userId: string, notes?: string) {
    const eco = await this.getECOById(ecoId);

    // Get user role
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw Errors.UserNotFound;
    }

    // Only approvers can reject ECOs
    if (user.role !== "APPROVER" && user.role !== "ADMIN") {
      throw Errors.OnlyApproversCanApproveECOs;
    }

    // Prevent self-rejection
    if (eco.createdBy === userId) {
      throw new Error("ECO creators cannot reject their own ECOs");
    }

    // Only allow rejection if ECO is in APPROVAL_1 stage
    if (eco.currentStage !== ECOStage.APPROVAL_1) {
      throw Errors.CanOnlyApproveECOsInApprovalStage;
    }

    // Create rejection approval record
    await prisma.eCOApproval.create({
      data: {
        ecoId,
        approverId: userId,
        stage: eco.currentStage,
        notes: notes || "ECO rejected",
        status: "REJECTED",
      },
    });

    // Reset to NEW stage
    const updated = await prisma.eCO.update({
      where: { id: ecoId },
      data: { currentStage: ECOStage.NEW },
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

    return await prisma.eCOApproval.findMany({
      where: { ecoId },
      include: { approver: true },
      orderBy: { createdAt: "asc" },
    });
  }

  async getECOsByProduct(productId: string) {
    return await prisma.eCO.findMany({
      where: { productId },
      include: {
        user: true,
        approvals: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getECOsByStage(stage: ECOStage) {
    return await prisma.eCO.findMany({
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

  private getNextStage(currentStage: ECOStage): ECOStage | null {
    const stageSequence = {
      [ECOStage.NEW]: ECOStage.APPROVAL_1,
      [ECOStage.APPROVAL_1]: ECOStage.DONE,
      [ECOStage.APPROVAL_2]: ECOStage.DONE, // Keep for backward compatibility
      [ECOStage.DONE]: null,
    };

    return stageSequence[currentStage];
  }

  private async activateVersion(eco: any) {
    if (eco.ecoType === "PRODUCT" && eco.product) {
      // Get current max version number - with null safety
      const currentVersions = eco.product.versions || [];
      const maxVersion = currentVersions.length > 0
        ? Math.max(...currentVersions.map((v: any) => v.versionNumber))
        : 0;

      // Archive old versions (optional logic, usually we just add new active)
      // await prisma.productVersion.updateMany({
      //     where: { productId: eco.productId, status: "ACTIVE" },
      //     data: { status: "ARCHIVED" }
      // });

      // Create new version
      const changes = eco.changesData as any;
      const lastVersion = currentVersions.find((v: any) => v.versionNumber === maxVersion);

      await prisma.productVersion.create({
        data: {
          productId: eco.productId,
          versionNumber: maxVersion + 1,
          status: "ACTIVE",
          salePrice: changes?.salePrice ?? lastVersion?.salePrice ?? 0,
          costPrice: changes?.costPrice ?? lastVersion?.costPrice ?? 0,
        }
      });

      // Update product master record
      await prisma.product.update({
        where: { id: eco.productId },
        data: { status: "ACTIVE" } // Ensure product is active
      });
    } else if (eco.ecoType === "BOM" && eco.bom) {
      if (eco.bom) {
        // 1. Get current max BOM version
        // Find existing BOMs for this product to determine new version string
        // Assuming bomVersion is a string like "1.0", "2.0" or integer. 
        // Based on Seed data, BOM status is ACTIVE.

        // Let's create a new BOM record as the new version
        // We clone the components and operations from the ECO's BOM (which contains the proposed changes)
        // Actually, the ECO points to a 'bomId'. Is this the OLD BoM or the DRAFT BoM?
        // If it's a DRAFT BoM created specifically for the ECO, we just Activate it.
        // If it's an Existing BoM being modified, we should likely Clone -> Modify -> Activate.

        // Given the current 'createECO' logic: it takes 'bomId'.
        // And 'updateECO' updates 'changesData'.
        // It seems 'changesData' holds the diff OR we might be editing a Draft BoM.

        // SIMPLIFICATION for Hackathon:
        // We assume the ECO *contains* the new BoM structure in 'changesData' if defined, 
        // OR we just mark the current BOM as 'ACTIVE' if it was a DRAFT.

        // Let's implement a CLONE strategy safely:
        // 1. Find the original BOM
        const originalBoM = eco.bom;

        // 2. Archive original BOM
        await prisma.bOM.update({
          where: { id: originalBoM.id },
          data: { status: "ARCHIVED" }
        });

        // 3. Create NEW BOM with incremented version
        // Parse version "v1" -> 2, etc. Or just append ".1"
        const newVersion = parseInt(originalBoM.bomVersion?.toString() || "0") + 1;

        // Generate a unique reference for the new BOM
        // Use original reference with version suffix, or generate new one
        const baseReference = originalBoM.reference || `BOM-${originalBoM.productId.slice(0, 8)}`;
        const newReference = `${baseReference}-v${newVersion}`;

        const newBoM = await prisma.bOM.create({
          data: {
            reference: newReference,
            productId: originalBoM.productId,
            bomVersion: newVersion,
            status: "ACTIVE",
            createdBy: eco.createdBy,
            components: {
              create: (originalBoM.components || []).map((c: any) => ({
                componentProductId: c.componentProductId,
                quantity: c.quantity // Apply changes from changesData here if needed
              }))
            },
            operations: {
              create: (originalBoM.operations || []).map((o: any) => ({
                operationName: o.operationName,
                timeMinutes: o.timeMinutes
              }))
            }
          }
        });

        // Audit
        await prisma.auditLog.create({
          data: {
            entityType: "BOM",
            entityId: newBoM.id,
            action: "ACTIVATE",
            changedBy: eco.createdBy, // The approver actually, but eco.createdBy is the owner
            newValue: newBoM
          }
        });
      }
    }
  }
}

export const ecoService = new ECOService();
