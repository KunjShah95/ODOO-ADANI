import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { CreateBOM, UpdateBOM } from "../types/bom.types.js";

export class BOMService {
  async createBOM(data: CreateBOM, userId: string) {
    // Verify product exists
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

    // Create BOM with components and operations
    const bom = await prisma.bom.create({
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

    return bom;
  }

  async listBOMs() {
    return await prisma.bom.findMany({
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
    const bom = await prisma.bom.findUnique({
      where: { id: bomId },
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: true,
      },
    });

    if (!bom) {
      throw new AppError(
        "BOM not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    return bom;
  }

  async getBOMsByProduct(productId: string) {
    return await prisma.bom.findMany({
      where: { productId, status: "ACTIVE" },
      include: {
        components: { include: { componentProduct: true } },
        operations: true,
      },
      orderBy: { bomVersion: "desc" },
    });
  }

  async updateBOM(bomId: string, data: UpdateBOM) {
    const bom = await this.getBOMById(bomId);

    // Update components if provided
    if (data.components) {
      // Delete old components
      await prisma.bomComponent.deleteMany({ where: { bomId } });

      // Create new components
      for (const comp of data.components) {
        await prisma.bomComponent.create({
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
      await prisma.bomOperation.deleteMany({ where: { bomId } });

      // Create new operations
      for (const op of data.operations) {
        await prisma.bomOperation.create({
          data: {
            bomId,
            operationName: op.operationName,
            timeMinutes: op.timeMinutes,
          },
        });
      }
    }

    return await this.getBOMById(bomId);
  }

  async deleteBOM(bomId: string) {
    const bom = await this.getBOMById(bomId);

    await prisma.bom.update({
      where: { id: bomId },
      data: { status: "ARCHIVED" },
    });

    return { message: "BOM archived successfully" };
  }

  async getBOMComponents(bomId: string) {
    const bom = await this.getBOMById(bomId);

    return await prisma.bomComponent.findMany({
      where: { bomId },
      include: { componentProduct: true },
    });
  }

  async getBOMOperations(bomId: string) {
    await this.getBOMById(bomId);

    return await prisma.bomOperation.findMany({
      where: { bomId },
    });
  }
}

export const bomService = new BOMService();