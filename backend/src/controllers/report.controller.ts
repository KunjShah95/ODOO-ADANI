import { Request, Response } from "express";
import { reportService } from "../services/report.service.js";

export class ReportController {
  async ecoHistory(_req: Request, res: Response) {
    const data = await reportService.ecoHistory();
    res.json(data);
  }

  async productVersions(_req: Request, res: Response) {
    const data = await reportService.productVersions();
    res.json(data);
  }

  async bomChanges(_req: Request, res: Response) {
    const data = await reportService.bomChanges();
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