import { prisma } from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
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
      throw Errors.StageConfigNotFound;
    }

    return prisma.stageConfig.update({ where: { id }, data });
  }

  async deleteConfig(id: string) {
    const existing = await prisma.stageConfig.findUnique({ where: { id } });
    if (!existing) {
      throw Errors.StageConfigNotFound;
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