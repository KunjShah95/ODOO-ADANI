import { Request, Response } from "express";
import { ecoService } from "../services/eco.service.js";
import {
  CreateECOSchema,
  UpdateECOSchema,
  ApproveECOSchema,
} from "../types/eco.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { ECOStage } from "@prisma/client";

export class ECOController {
  async createECO(req: Request, res: Response) {
    const validation = CreateECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const eco = await ecoService.createECO(validation.data, req.userId!);
    res.status(201).json(eco);
  }

  async listECOs(req: Request, res: Response) {
    const ecos = await ecoService.listECOs();
    res.json(ecos);
  }

  async getECOById(req: Request, res: Response) {
    const eco = await ecoService.getECOById(req.params.id);
    res.json(eco);
  }

  async updateECO(req: Request, res: Response) {
    const validation = UpdateECOSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const eco = await ecoService.updateECO(
      req.params.id,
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

    const eco = await ecoService.approveECO(
      req.params.id,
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

    const eco = await ecoService.rejectECO(
      req.params.id,
      req.userId!,
      validation.data.notes
    );
    res.json(eco);
  }

  async getApprovalHistory(req: Request, res: Response) {
    const approvals = await ecoService.getECOApprovalHistory(req.params.id);
    res.json(approvals);
  }

  async getECOsByProduct(req: Request, res: Response) {
    const ecos = await ecoService.getECOsByProduct(req.params.productId);
    res.json(ecos);
  }

  async getECOsByStage(req: Request, res: Response) {
    const stage = req.params.stage as ECOStage;
    const ecos = await ecoService.getECOsByStage(stage);
    res.json(ecos);
  }

  async getChanges(req: Request, res: Response) {
    const diff = await ecoService.generateDiff(req.params.id);
    res.json(diff);
  }
}

export const ecoController = new ECOController();