import { Request, Response } from "express";
import { stageConfigService } from "../services/stage-config.service.js";
import {
  StageConfigCreateSchema,
  StageConfigUpdateSchema,
  StageReorderSchema,
} from "../types/stage.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class StageConfigController {
  async listStageConfigs(req: Request, res: Response) {
    const configs = await stageConfigService.listStageConfigs();
    res.json(configs);
  }

  async getStageConfig(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const config = await stageConfigService.getStageConfigById(id);
    res.json(config);
  }

  async createStageConfig(req: Request, res: Response) {
    const validation = StageConfigCreateSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const config = await stageConfigService.createStageConfig(
      validation.data
    );
    res.status(HTTP_STATUS.CREATED).json(config);
  }

  async updateStageConfig(req: Request, res: Response) {
    const validation = StageConfigUpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const config = await stageConfigService.updateStageConfig(
      id,
      validation.data
    );
    res.json(config);
  }

  async deleteStageConfig(req: Request, res: Response) {
    const id: string = typeof req.params.id === 'string' ? req.params.id : req.params.id[0];
    const result = await stageConfigService.deleteStageConfig(id);
    res.json(result);
  }

  async reorderStages(req: Request, res: Response) {
    const validation = StageReorderSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const stages = await stageConfigService.reorderStages(validation.data);
    res.json({ stages, message: "Stages reordered successfully" });
  }
}

export const stageConfigController = new StageConfigController();
