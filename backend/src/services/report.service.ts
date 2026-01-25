import { prisma } from "../db/prisma.js";

export class ReportService {
  async ecoHistory() {
    return prisma.eCO.findMany({
      include: {
        product: true,
        bom: true,
        approvals: true,
        user: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async productVersions() {
    return prisma.productVersion.findMany({
      include: { product: true },
      orderBy: [{ product: { name: "asc" } }, { versionNumber: "desc" }],
    });
  }

  async bomChanges() {
    return prisma.bOM.findMany({
      include: {
        product: true,
        components: { include: { componentProduct: true } },
        operations: true,
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async archivedItems() {
    const [products, boms] = await Promise.all([
      prisma.product.findMany({ where: { status: "ARCHIVED" }, include: { versions: true } }),
      prisma.bOM.findMany({ where: { status: "ARCHIVED" }, include: { product: true } }),
    ]);

    return { products, boms };
  }

  async activeMatrix() {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        versions: { where: { status: "ACTIVE" }, orderBy: { versionNumber: "desc" }, take: 1 },
        boms: { where: { status: "ACTIVE" }, include: { components: true, operations: true }, take: 1 },
      },
    });

    return products.map((p) => ({
      productId: p.id,
      name: p.name,
      activeVersion: p.versions[0],
      activeBOM: p.boms[0] ?? null,
    }));
  }

  async ecoByStage() {
    const ecos = await prisma.eCO.findMany();
    const grouped: Record<string, number> = {};
    ecos.forEach((eco: any) => {
      grouped[eco.currentStage] = (grouped[eco.currentStage] ?? 0) + 1;
    });
    return grouped;
  }
}

export const reportService = new ReportService();