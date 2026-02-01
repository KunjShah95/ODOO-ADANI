import { prisma } from "../db/prisma.js";
import { Errors } from "../errors/common-errors.js";
import type { StageConfigCreate, StageConfigUpdate, StageReorder } from "../types/stage.types.js";

export class StageConfigService {
  async listStageConfigs() {
    return await prisma.stageConfig.findMany({
      orderBy: { sequence: "asc" },
    });
  }

  async getStageConfigById(id: string) {
    const config = await prisma.stageConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw Errors.StageConfigNotFound;
    }

    return config;
  }

  async getStageConfigByName(stageName: string) {
    const config = await prisma.stageConfig.findUnique({
      where: { stageName },
    });

    if (!config) {
      throw Errors.StageConfigNotFound;
    }

    return config;
  }

  async createStageConfig(data: StageConfigCreate) {
    // Check if stage name already exists
    const existing = await prisma.stageConfig.findUnique({
      where: { stageName: data.stageName },
    });

    if (existing) {
      throw Errors.StageNameExists;
    }

    // Check if sequence is unique
    const seqExists = await prisma.stageConfig.findUnique({
      where: { sequence: data.sequence },
    });

    if (seqExists) {
      throw Errors.SequenceInUse(data.sequence);
    }

    return await prisma.stageConfig.create({
      data: {
        stageName: data.stageName,
        sequence: data.sequence,
        approvalRequired: data.approvalRequired ?? true,
        approverRole: data.approverRole as any,
      },
    });
  }

  async updateStageConfig(id: string, data: StageConfigUpdate) {
    // Verify exists
    await this.getStageConfigById(id);

    // Check if new name conflicts
    if (data.stageName) {
      const existing = await prisma.stageConfig.findFirst({
        where: {
          stageName: data.stageName,
          NOT: { id },
        },
      });

      if (existing) {
        throw Errors.StageNameExists;
      }
    }

    // Check if new sequence conflicts
    if (data.sequence !== undefined) {
      const existing = await prisma.stageConfig.findFirst({
        where: {
          sequence: data.sequence,
          NOT: { id },
        },
      });

      if (existing) {
        throw Errors.SequenceInUse(data.sequence);
      }
    }

    return await prisma.stageConfig.update({
      where: { id },
      data: {
        stageName: data.stageName,
        sequence: data.sequence,
        approvalRequired: data.approvalRequired,
        approverRole: data.approverRole as any,
      },
    });
  }

  async deleteStageConfig(id: string) {
    // Verify exists
    await this.getStageConfigById(id);

    // Check if any ECOs reference this stage
    const ecoWithStage = await prisma.eCO.findFirst({
      where: {
        currentStage: (await this.getStageConfigById(id)).stageName as any,
      },
    });

    if (ecoWithStage) {
      throw Errors.CannotDeleteStageWithActiveECOs;
    }

    await prisma.stageConfig.delete({
      where: { id },
    });

    return { message: "Stage config deleted successfully" };
  }

  async reorderStages(data: StageReorder) {
    // Verify all IDs exist
    const ids = data.stages.map((s) => s.id);
    const existing = await prisma.stageConfig.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });

    if (existing.length !== ids.length) {
      throw Errors.OneOrMoreStageIDsNotFound;
    }

    // Check for duplicate sequences
    const sequences = data.stages.map((s) => s.sequence);
    if (new Set(sequences).size !== sequences.length) {
      throw Errors.DuplicateSequences;
    }

    // Update all in transaction
    const result = await prisma.$transaction(
      data.stages.map((stage) =>
        prisma.stageConfig.update({
          where: { id: stage.id },
          data: { sequence: stage.sequence },
        })
      )
    );

    return result.sort((a, b) => a.sequence - b.sequence);
  }
}

export const stageConfigService = new StageConfigService();
