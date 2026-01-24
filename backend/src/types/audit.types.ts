import { z } from "zod";

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(25),
});

export const AuditFilterSchema = PaginationQuerySchema.extend({
  entityType: z.enum(["PRODUCT", "BOM", "ECO", "USER"]).optional(),
  entityId: z.string().optional(),
});

export type PaginationQuery = z.infer<typeof PaginationQuerySchema>;
export type AuditFilter = z.infer<typeof AuditFilterSchema>;