import { Request, Response } from "express";
import { bomService } from "../services/bom.service.js";
import { CreateBOMSchema, UpdateBOMSchema } from "../types/bom.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class BOMController {
  async createBOM(req: Request, res: Response) {
    const validation = CreateBOMSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const bom = await bomService.createBOM(validation.data, req.userId!);
    res.status(201).json(bom);
  }

  async listBOMs(req: Request, res: Response) {
    const boms = await bomService.listBOMs();
    res.json(boms);
  }

  async getBOMById(req: Request, res: Response) {
    const bom = await bomService.getBOMById(req.params.id);
    res.json(bom);
  }

  async getBOMsByProduct(req: Request, res: Response) {
    const boms = await bomService.getBOMsByProduct(req.params.productId);
    res.json(boms);
  }

  async updateBOM(req: Request, res: Response) {
    const validation = UpdateBOMSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const bom = await bomService.updateBOM(req.params.id, validation.data);
    res.json(bom);
  }

  async deleteBOM(req: Request, res: Response) {
    const result = await bomService.deleteBOM(req.params.id);
    res.json(result);
  }

  async getBOMComponents(req: Request, res: Response) {
    const components = await bomService.getBOMComponents(req.params.id);
    res.json(components);
  }

  async getBOMOperations(req: Request, res: Response) {
    const operations = await bomService.getBOMOperations(req.params.id);
    res.json(operations);
  }
}

export const bomController = new BOMController();