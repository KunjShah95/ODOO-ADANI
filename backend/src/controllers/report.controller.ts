import { Request, Response } from "express";
import { reportService } from "../services/report.service.js";

export class ReportController {
  async ecoHistory(req: Request, res: Response) {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 25;

    const data = await reportService.ecoHistory({ page, pageSize });
    res.json(data);
  }

  async productVersions(req: Request, res: Response) {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 25;

    const data = await reportService.productVersions({ page, pageSize });
    res.json(data);
  }

  async bomChanges(req: Request, res: Response) {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 25;

    const data = await reportService.bomChanges({ page, pageSize });
    res.json(data);
  }

  async archived(_req: Request, res: Response) {
    const data = await reportService.archivedItems();
    res.json(data);
  }

  async activeMatrix(_req: Request, res: Response) {
    const data = await reportService.activeMatrix();
    res.json(data);
  }

  async ecoByStage(_req: Request, res: Response) {
    const data = await reportService.ecoByStage();
    res.json(data);
  }
}

export const reportController = new ReportController();