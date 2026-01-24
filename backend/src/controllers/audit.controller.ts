import { Request, Response } from "express";
import { auditService } from "../services/audit.service.js";
import { AuditFilterSchema, PaginationQuerySchema } from "../types/audit.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class AuditController {
  async list(req: Request, res: Response) {
    const parsed = AuditFilterSchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(parsed.error) });
    }

    const audits = await auditService.list(parsed.data);
    res.json(audits);
  }

  async history(req: Request, res: Response) {
    const pagination = PaginationQuerySchema.safeParse(req.query);
    if (!pagination.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(pagination.error) });
    }

    const type: string = typeof req.params.type === 'string' ? req.params.type : req.params.type[0];
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const audits = await auditService.history(type, id, pagination.data);
    res.json(audits);
  }

  async export(_req: Request, res: Response) {
    const payload = await auditService.exportAll();
    res.json(payload);
  }
}

export const auditController = new AuditController();