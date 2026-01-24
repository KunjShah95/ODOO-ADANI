import { prisma } from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
import { CreateBOM, UpdateBOM } from "../types/bom.types.js";

export class BOMService {
  async createBOM(data: CreateBOM, userId: string) {
    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw Errors.ProductNotFound;
    }

    // Create BOM with components and operations
    const bom = await prisma.bOM.create({
      data: {
        productId: data.productId,
        status: "ACTIVE",
        createdBy: userId,
        components: {
          create: data.components?.map((comp) => ({
            componentProductId: comp.componentProductId,
            quantity: comp.quantity,
          })),
        },
        operations: {
          create: data.operations?.map((op) => ({
            operationName: op.operationName,
            timeMinutes: op.timeMinutes,
          })),
        },
      },
      include: {
        components: { include: { componentProduct: true } },
        operations: true,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "BOM",
        entityId: bom.id,
        action: "CREATE",
        changedBy: userId,
        newValue: bom,
      },
    });

    return bom;
  }

  async listBOMs() {
    return await prisma.bOM.findMany({
      where: { status: "ACTIVE" },
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getBOMById(bomId: string) {
    const bom = await prisma.bOM.findUnique({
      where: { id: bomId },
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: true,
      },
    });

    if (!bom) {
      throw Errors.BOMNotFound;
    }

    return bom;
  }

  async getBOMsByProduct(productId: string) {
    return await prisma.bOM.findMany({
      where: { productId, status: "ACTIVE" },
      include: {
        components: { include: { componentProduct: true } },
        operations: true,
      },
      orderBy: { bomVersion: "desc" },
    });
  }

  async updateBOM(bomId: string, data: UpdateBOM, userId: string) {
    const originalBoM = await this.getBOMById(bomId);

    // Update components if provided
    if (data.components) {
      // Delete old components
      await prisma.bOMComponent.deleteMany({ where: { bomId } });

      // Create new components
      for (const comp of data.components) {
        await prisma.bOMComponent.create({
          data: {
            bomId,
            componentProductId: comp.componentProductId,
            quantity: comp.quantity,
          },
        });
      }
    }

    // Update operations if provided
    if (data.operations) {
      // Delete old operations
      await prisma.bOMOperation.deleteMany({ where: { bomId } });

      // Create new operations
      for (const op of data.operations) {
        await prisma.bOMOperation.create({
          data: {
            bomId,
            operationName: op.operationName,
            timeMinutes: op.timeMinutes,
          },
        });
      }
    }

    const updatedBoM = await this.getBOMById(bomId);

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "BOM",
        entityId: bomId,
        action: "UPDATE",
        changedBy: userId,
        oldValue: originalBoM,
        newValue: updatedBoM,
      },
    });

    return updatedBoM;
  }

  async deleteBOM(bomId: string) {
  const bom = await this.getBOMById(bomId);

  await prisma.bOM.update({
    where: { id: bomId },
    data: { status: "ARCHIVED" },
  });

  return { message: "BOM archived successfully" };
}

  async getBOMComponents(bomId: string) {
  const bom = await this.getBOMById(bomId);

  return await prisma.bOMComponent.findMany({
    where: { bomId },
    include: { componentProduct: true },
  });
}

  async getBOMOperations(bomId: string) {
  await this.getBOMById(bomId);

  return await prisma.bOMOperation.findMany({
    where: { bomId },
  });
}
}

export const bomService = new BOMService();