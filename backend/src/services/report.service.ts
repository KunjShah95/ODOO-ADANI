import { prisma } from "../db/prisma.js";

export interface PaginationOptions {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  items: T[];
}

export class ReportService {
  /**
   * ECO History Report - All ECOs with status
   */
  async ecoHistory(options?: PaginationOptions): Promise<PaginatedResult<any>> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 25;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.eco.findMany({
        include: {
          product: { select: { id: true, name: true } },
          bom: { select: { id: true, bomVersion: true, productId: true } },
          approvals: {
            include: {
              approver: { select: { id: true, email: true, name: true } },
            },
            orderBy: { createdAt: "asc" },
          },
          user: { select: { id: true, email: true, name: true } },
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
      items: items.map((eco) => ({
        id: eco.id,
        title: eco.title,
        description: eco.description,
        ecoType: eco.ecoType,
        currentStage: eco.currentStage,
        versionUpdate: eco.versionUpdate,
        product: eco.product,
        bom: eco.bom,
        createdBy: eco.user,
        createdAt: eco.createdAt,
        updatedAt: eco.updatedAt,
        approvalCount: eco.approvals.length,
        latestApproval: eco.approvals[eco.approvals.length - 1] || null,
      })),
    };
  }

  /**
   * Product Versions Report - All product version changes
   */
  async productVersions(options?: PaginationOptions): Promise<PaginatedResult<any>> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 25;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.productVersion.findMany({
        include: {
          product: { select: { id: true, name: true, currentVersion: true, status: true } },
        },
        orderBy: [
          { product: { name: "asc" } },
          { versionNumber: "desc" },
        ],
        skip,
        take: pageSize,
      }),
      prisma.productVersion.count(),
    ]);

    return {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      items: items.map((v) => ({
        id: v.id,
        productId: v.productId,
        productName: v.product.name,
        versionNumber: v.versionNumber,
        salePrice: v.salePrice,
        costPrice: v.costPrice,
        status: v.status,
        isCurrentVersion: v.product.currentVersion === v.versionNumber,
        createdAt: v.createdAt,
      })),
    };
  }

  /**
   * BOM Changes Report - All BOM modifications
   */
  async bomChanges(options?: PaginationOptions): Promise<PaginatedResult<any>> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 25;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.bom.findMany({
        include: {
          product: { select: { id: true, name: true } },
          components: {
            include: {
              componentProduct: { select: { id: true, name: true } },
            },
          },
          operations: true,
          user: { select: { id: true, email: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.bom.count(),
    ]);

    return {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      items: items.map((bom) => ({
        id: bom.id,
        productId: bom.productId,
        productName: bom.product.name,
        bomVersion: bom.bomVersion,
        status: bom.status,
        componentCount: bom.components.length,
        operationCount: bom.operations.length,
        totalOperationTime: bom.operations.reduce((sum, op) => sum + op.timeMinutes, 0),
        createdBy: bom.user,
        createdAt: bom.createdAt,
        updatedAt: bom.updatedAt,
        components: bom.components.map((c) => ({
          productId: c.componentProductId,
          productName: c.componentProduct.name,
          quantity: c.quantity,
        })),
        operations: bom.operations.map((o) => ({
          name: o.operationName,
          timeMinutes: o.timeMinutes,
        })),
      })),
    };
  }

  /**
   * Archived Items Report - Archived products and BOMs
   */
  async archivedItems(): Promise<{
    products: any[];
    boms: any[];
    summary: { productsCount: number; bomsCount: number };
  }> {
    const [products, boms] = await Promise.all([
      prisma.product.findMany({
        where: { status: "ARCHIVED" },
        include: {
          versions: { orderBy: { versionNumber: "desc" } },
          user: { select: { id: true, email: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.bom.findMany({
        where: { status: "ARCHIVED" },
        include: {
          product: { select: { id: true, name: true } },
          user: { select: { id: true, email: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return {
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        lastVersion: p.currentVersion,
        versionCount: p.versions.length,
        createdBy: p.user,
        updatedAt: p.updatedAt,
      })),
      boms: boms.map((b) => ({
        id: b.id,
        productId: b.productId,
        productName: b.product.name,
        bomVersion: b.bomVersion,
        createdBy: b.user,
        updatedAt: b.updatedAt,
      })),
      summary: {
        productsCount: products.length,
        bomsCount: boms.length,
      },
    };
  }

  /**
   * Active Matrix Report - Current product-version-BOM map
   */
  async activeMatrix(): Promise<any[]> {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        versions: {
          where: { status: "ACTIVE" },
          orderBy: { versionNumber: "desc" },
          take: 1,
        },
        boms: {
          where: { status: "ACTIVE" },
          include: {
            components: {
              include: {
                componentProduct: { select: { id: true, name: true } },
              },
            },
            operations: true,
          },
          orderBy: { bomVersion: "desc" },
          take: 1,
        },
      },
      orderBy: { name: "asc" },
    });

    return products.map((p) => {
      const activeVersion = p.versions[0];
      const activeBOM = p.boms[0];

      return {
        productId: p.id,
        productName: p.name,
        activeVersion: activeVersion
          ? {
            id: activeVersion.id,
            versionNumber: activeVersion.versionNumber,
            salePrice: activeVersion.salePrice,
            costPrice: activeVersion.costPrice,
          }
          : null,
        activeBOM: activeBOM
          ? {
            id: activeBOM.id,
            bomVersion: activeBOM.bomVersion,
            componentCount: activeBOM.components.length,
            operationCount: activeBOM.operations.length,
            totalCost: this.calculateBOMCost(activeBOM as any),
          }
          : null,
        hasAllData: !!activeVersion && !!activeBOM,
      };
    });
  }

  /**
   * ECO by Stage Report - ECOs grouped by stage
   */
  async ecoByStage(): Promise<{
    stages: Record<string, { count: number; items: any[] }>;
    summary: { total: number; byStage: Record<string, number> };
  }> {
    const ecos = await prisma.eco.findMany({
      include: {
        product: { select: { id: true, name: true } },
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const stages: Record<string, { count: number; items: any[] }> = {};
    const byStage: Record<string, number> = {};

    for (const eco of ecos) {
      const stage = eco.currentStage;

      if (!stages[stage]) {
        stages[stage] = { count: 0, items: [] };
        byStage[stage] = 0;
      }

      stages[stage].count++;
      byStage[stage]++;

      // Only include first 10 items per stage in detailed view
      if (stages[stage].items.length < 10) {
        stages[stage].items.push({
          id: eco.id,
          title: eco.title,
          ecoType: eco.ecoType,
          product: eco.product,
          createdBy: eco.user,
          createdAt: eco.createdAt,
        });
      }
    }

    return {
      stages,
      summary: {
        total: ecos.length,
        byStage,
      },
    };
  }

  /**
   * Helper: Calculate BOM cost based on component prices
   */
  private calculateBOMCost(bom: {
    components: Array<{
      quantity: number;
      componentProduct: { id: string; name: string };
    }>;
  }): number {
    // This would need product version data for accurate pricing
    // For now, return component count as placeholder
    return bom.components.reduce((sum, c) => sum + c.quantity, 0);
  }
}

export const reportService = new ReportService();