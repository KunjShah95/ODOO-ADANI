import { Request, Response } from "express";
import { stageService } from "../services/stage.service.js";
import { StageConfigCreateSchema, StageConfigUpdateSchema, StageReorderSchema } from "../types/stage.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class StageController {
  async list(_req: Request, res: Response) {
    const stages = await stageService.listConfigs();
    res.json(stages);
  }

  async create(req: Request, res: Response) {
    const parsed = StageConfigCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(parsed.error) });
    }

    const stage = await stageService.createConfig(parsed.data);
    res.status(HTTP_STATUS.CREATED).json(stage);
  }

  async update(req: Request, res: Response) {
    const parsed = StageConfigUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(parsed.error) });
    }

    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const stage = await stageService.updateConfig(id, parsed.data);
    res.json(stage);
  }

  async remove(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const result = await stageService.deleteConfig(id);
    res.json(result);
  }

  async reorder(req: Request, res: Response) {
    const parsed = StageReorderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ errors: formatZodError(parsed.error) });
    }

    const stages = await stageService.reorderStages(parsed.data);
    res.json(stages);
  }
}

export const stageController = new StageController();