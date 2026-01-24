import { prisma } from "../db/prisma.js";
import { AuditFilter, PaginationQuery } from "../types/audit.types.js";

export class AuditService {
  async list(filter: AuditFilter) {
    const page = filter.page ?? 1;
    const pageSize = filter.pageSize ?? 25;
    const skip = (page - 1) * pageSize;

    const where = {
      ...(filter.entityType && { entityType: filter.entityType as any }),
      ...(filter.entityId && { entityId: filter.entityId }),
    };

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: { user: true },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items,
    };
  }

  async history(entityType: string, entityId: string, pagination: PaginationQuery) {
    const page = pagination.page ?? 1;
    const pageSize = pagination.pageSize ?? 25;
    const skip = (page - 1) * pageSize;

    const where = { entityType: entityType as any, entityId };

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: { user: true },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items,
    };
  }

  async exportAll() {
    const items = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" } });
    return { count: items.length, items };
  }
}

export const auditService = new AuditService();