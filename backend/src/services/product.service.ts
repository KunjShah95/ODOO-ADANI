import { prisma } from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
import type { CreateProduct, UpdateProduct } from "../types/product.types.js";

export class ProductService {
  async createProduct(data: CreateProduct, userId: string) {
    // Check if product with same name already exists
    const existingProduct = await prisma.product.findUnique({
      where: { name: data.name },
    });

    if (existingProduct) {
      throw Errors.ProductExists;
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

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "PRODUCT",
        entityId: product.id,
        action: "CREATE",
        changedBy: userId,
        newValue: product,
      },
    });

    return product;
  }

  // ... listProducts, getProductById, getActiveProducts unchanged ...

  async updateProduct(productId: string, data: UpdateProduct, userId: string) {
    // Added userId param
    const oldProduct = await this.getProductById(productId);

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.status && { status: data.status }),
      },
      include: { versions: true },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "PRODUCT",
        entityId: productId,
        action: "UPDATE",
        changedBy: userId,
        oldValue: oldProduct,
        newValue: updatedProduct,
      },
    });

    return updatedProduct;
  }

  async deleteProduct(productId: string, userId: string) {
    // Added userId param
    const oldProduct = await this.getProductById(productId);

    const result = await prisma.product.update({
      where: { id: productId },
      data: { status: "ARCHIVED" },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        entityType: "PRODUCT",
        entityId: productId,
        action: "ARCHIVE",
        changedBy: userId,
        oldValue: oldProduct,
        newValue: { status: "ARCHIVED" },
      },
    });

    return {
      message: "Product archived successfully",
      productId: result.id,
    };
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
        ecos: {
          include: { approvals: true, user: true },
        },
      },
    });

    if (!product) {
      throw Errors.ProductNotFound;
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

  async getProductVersions(productId: string) {
    const product = await this.getProductById(productId);

    return await prisma.productVersion.findMany({
      where: { productId },
      orderBy: { versionNumber: "desc" },
    });
  }
}

export const productService = new ProductService();
