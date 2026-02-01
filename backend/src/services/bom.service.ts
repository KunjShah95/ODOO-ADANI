import { Prisma } from "@prisma/client";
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

    // Check reference uniqueness
    const existing = await prisma.bOM.findUnique({
      where: { reference: data.reference },
    });
    if (existing) {
      throw Errors.BOMReferenceExists;
    }

    // Next bomVersion for this product (unique on productId + bomVersion)
    const max = await prisma.bOM.aggregate({
      where: { productId: data.productId },
      _max: { bomVersion: true },
    });
    const bomVersion = (max._max.bomVersion ?? 0) + 1;

    const raw = Array.isArray(data.rawComponents) ? data.rawComponents : [];
    const comps = data.components ?? [];
    const ops = data.operations ?? [];

    let bom: Awaited<ReturnType<typeof prisma.bOM.create>>;
    try {
      bom = await prisma.bOM.create({
        data: {
          productId: data.productId,
          reference: data.reference,
          bomVersion,
          status: "ACTIVE",
          rawComponents: raw.length > 0 ? (raw as object) : undefined,
          createdBy: userId,
          components: {
            create: comps.map((c) => ({
              componentProductId: c.componentProductId,
              quantity: c.quantity,
            })),
          },
          operations: {
            create: ops.map((op) => ({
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
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw Errors.BOMReferenceExists;
      }
      throw err;
    }

    try {
      await prisma.auditLog.create({
        data: {
          entityType: "BOM",
          entityId: bom.id,
          action: "CREATE",
          changedBy: userId,
          newValue: {
            id: bom.id,
            reference: bom.reference,
            productId: bom.productId,
            rawComponents: bom.rawComponents,
            status: bom.status,
            createdAt: bom.createdAt,
          },
        },
      });
    } catch (auditErr) {
      console.error("BOM create audit log failed:", auditErr);
    }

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

    if (data.reference !== undefined) {
      const existing = await prisma.bOM.findFirst({
        where: { reference: data.reference, id: { not: bomId } },
      });
      if (existing) {
        throw Errors.BOMReferenceExists;
      }
    }

    const bomUpdate: { reference?: string; rawComponents?: object } = {};
    if (data.reference !== undefined) bomUpdate.reference = data.reference;
    if (data.rawComponents !== undefined) bomUpdate.rawComponents = data.rawComponents as object;
    if (Object.keys(bomUpdate).length > 0) {
      await prisma.bOM.update({
        where: { id: bomId },
        data: bomUpdate,
      });
    }

    const components = data.components ?? [];
    if (components.length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.bOMComponent.deleteMany({ where: { bomId } });
        for (const comp of components) {
          await tx.bOMComponent.create({
            data: {
              bomId,
              componentProductId: comp.componentProductId,
              quantity: comp.quantity,
            },
          });
        }
      });
    }

    const operations = data.operations ?? [];
    if (operations.length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.bOMOperation.deleteMany({ where: { bomId } });
        for (const op of operations) {
          await tx.bOMOperation.create({
            data: {
              bomId,
              operationName: op.operationName,
              timeMinutes: op.timeMinutes,
            },
          });
        }
      });
    }

    const updatedBoM = await this.getBOMById(bomId);

    try {
      await prisma.auditLog.create({
        data: {
          entityType: "BOM",
          entityId: bomId,
          action: "UPDATE",
          changedBy: userId,
          oldValue: {
            id: originalBoM.id,
            reference: originalBoM.reference,
            productId: originalBoM.productId,
            rawComponents: originalBoM.rawComponents,
            status: originalBoM.status,
          },
          newValue: {
            id: updatedBoM.id,
            reference: updatedBoM.reference,
            productId: updatedBoM.productId,
            rawComponents: updatedBoM.rawComponents,
            status: updatedBoM.status,
          },
        },
      });
    } catch (auditErr) {
      console.error("BOM update audit log failed:", auditErr);
    }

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