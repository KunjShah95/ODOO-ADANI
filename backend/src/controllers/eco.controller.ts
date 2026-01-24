import { Request, Response } from "express";
import { ecoService } from "../services/eco.service.js";
import {
  CreateECOSchema,
  UpdateECOSchema,
  ApproveECOSchema,
} from "../types/eco.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import type { EcoStage } from "@prisma/client";

export class ECOController {
  async createECO(req: Request, res: Response) {
    const validation = CreateECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const eco = await ecoService.createECO(validation.data, req.userId!);
    res.status(HTTP_STATUS.CREATED).json(eco);
  }

  async listECOs(req: Request, res: Response) {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 25;

    const result = await ecoService.listECOs({ page, pageSize });
    res.json(result);
  }

  async getECOById(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const eco = await ecoService.getECOById(id);
    res.json(eco);
  }

  async updateECO(req: Request, res: Response) {
    const validation = UpdateECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const eco = await ecoService.updateECO(
      id,
      validation.data,
      req.userId!
    );
    res.json(eco);
  }

  async approveECO(req: Request, res: Response) {
    const validation = ApproveECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const eco = await ecoService.approveECO(
      id,
      req.userId!,
      validation.data.notes
    );
    res.json(eco);
  }

  async rejectECO(req: Request, res: Response) {
    const validation = ApproveECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const eco = await ecoService.rejectECO(
      id,
      req.userId!,
      validation.data.notes
    );
    res.json(eco);
  }

  async getApprovalHistory(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const approvals = await ecoService.getECOApprovalHistory(id);
    res.json(approvals);
  }

  async getECOsByProduct(req: Request, res: Response) {
    const productId: string = typeof req.params.productId === 'string' ? req.params.productId : req.params.productId[0];
    const ecos = await ecoService.getECOsByProduct(productId);
    res.json(ecos);
  }

  async getECOsByStage(req: Request, res: Response) {
    const stageParam: string = typeof req.params.stage === 'string' ? req.params.stage : req.params.stage[0];
    const stage = stageParam as EcoStage;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 25;

    const result = await ecoService.getECOsByStage(stage, { page, pageSize });
    res.json(result);
  }

  async getChanges(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const diff = await ecoService.generateDiff(id);
    res.json(diff);
  }

  async getComparison(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const comparison = await ecoService.generateComparison(id);
    res.json(comparison);
  }

  async canApprove(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const result = await ecoService.canUserApprove(id, req.userId!);
    res.json(result);
  }
}

export const ecoController = new ECOController();