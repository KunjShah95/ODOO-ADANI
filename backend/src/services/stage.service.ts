import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { StageConfigCreate, StageConfigUpdate, StageReorder } from "../types/stage.types.js";

export class StageService {
  async listConfigs() {
    return prisma.stageConfig.findMany({ orderBy: { sequence: "asc" } });
  }

  async createConfig(data: StageConfigCreate) {
    return prisma.stageConfig.create({ data });
  }

  async updateConfig(id: string, data: StageConfigUpdate) {
    const existing = await prisma.stageConfig.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Stage config not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
    }

    return prisma.stageConfig.update({ where: { id }, data });
  }

  async deleteConfig(id: string) {
    const existing = await prisma.stageConfig.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Stage config not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
    }
    await prisma.stageConfig.delete({ where: { id } });
    return { message: "Stage config deleted", id };
  }

  async reorderStages(payload: StageReorder) {
    await prisma.$transaction(
      payload.stages.map((stage) =>
        prisma.stageConfig.update({ where: { id: stage.id }, data: { sequence: stage.sequence } })
      )
    );
    return this.listConfigs();
  }
}

export const stageService = new StageService();