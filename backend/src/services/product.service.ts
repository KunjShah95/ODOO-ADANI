import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import type { CreateProduct, UpdateProduct } from "../types/product.types.js";

export class ProductService {
  async createProduct(data: CreateProduct, userId: string) {
    // Check if product with same name already exists
    const existingProduct = await prisma.product.findUnique({
      where: { name: data.name },
    });

    if (existingProduct) {
      throw new AppError(
        "Product with this name already exists",
        HTTP_STATUS.CONFLICT,
        ErrorCode.CONFLICT
      );
    }

    // Create product with initial version
    const product = await prisma.product.create({
      data: {
        name: data.name,
        createdBy: userId,
        status: "ACTIVE",
        versions: {
          create: [
            {
              versionNumber: 1,
              salePrice: data.salePrice,
              costPrice: data.costPrice,
              status: "ACTIVE",
            },
          ],
        },
      },
      include: {
        versions: true,
      },
    });

    return product;
  }

  async listProducts() {
    return await prisma.product.findMany({
      include: {
        versions: true,
        boms: true,
        _count: {
          select: { boms: true, ecos: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getProductById(productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        versions: {
          orderBy: { versionNumber: "desc" },
        },
        boms: {
          include: {
            components: { include: { componentProduct: true } },
            operations: true,
          },
        },
        attachments: true,
        ecos: {
          include: { approvals: true, user: true },
        },
      },
    });

    if (!product) {
      throw new AppError(
        "Product not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    return product;
  }

  async getActiveProducts() {
    return await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        versions: {
          where: { status: "ACTIVE" },
          take: 1,
          orderBy: { versionNumber: "desc" },
        },
      },
    });
  }

  async updateProduct(productId: string, data: UpdateProduct) {
    // Verify product exists
    await this.getProductById(productId);

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.status && { status: data.status }),
      },
      include: { versions: true },
    });

    return updatedProduct;
  }

  async deleteProduct(productId: string) {
    // Verify product exists and archive instead of deleting
    await this.getProductById(productId);

    const result = await prisma.product.update({
      where: { id: productId },
      data: { status: "ARCHIVED" },
    });

    return {
      message: "Product archived successfully",
      productId: result.id,
    };
  }

  async getProductVersions(productId: string) {
    const product = await this.getProductById(productId);

    return await prisma.productVersion.findMany({
      where: { productId },
      orderBy: { versionNumber: "desc" },
    });
  }
}

export const productService = new ProductService();
