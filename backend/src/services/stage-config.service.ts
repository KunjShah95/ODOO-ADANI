import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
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
      throw new AppError(
        "Stage configuration not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    return config;
  }

  async getStageConfigByName(stageName: string) {
    const config = await prisma.stageConfig.findUnique({
      where: { stageName },
    });

    if (!config) {
      throw new AppError(
        `Stage '${stageName}' not found`,
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    return config;
  }

  async createStageConfig(data: StageConfigCreate) {
    // Check if stage name already exists
    const existing = await prisma.stageConfig.findUnique({
      where: { stageName: data.stageName },
    });

    if (existing) {
      throw new AppError(
        "Stage with this name already exists",
        HTTP_STATUS.CONFLICT,
        ErrorCode.CONFLICT
      );
    }

    // Check if sequence is unique
    const seqExists = await prisma.stageConfig.findUnique({
      where: { sequence: data.sequence },
    });

    if (seqExists) {
      throw new AppError(
        `Sequence ${data.sequence} already in use`,
        HTTP_STATUS.CONFLICT,
        ErrorCode.CONFLICT
      );
    }

    return await prisma.stageConfig.create({
      data,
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
        throw new AppError(
          "Stage with this name already exists",
          HTTP_STATUS.CONFLICT,
          ErrorCode.CONFLICT
        );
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
        throw new AppError(
          `Sequence ${data.sequence} already in use`,
          HTTP_STATUS.CONFLICT,
          ErrorCode.CONFLICT
        );
      }
    }

    return await prisma.stageConfig.update({
      where: { id },
      data,
    });
  }

  async deleteStageConfig(id: string) {
    // Verify exists
    await this.getStageConfigById(id);

    // Check if any ECOs reference this stage
    const ecoWithStage = await prisma.eco.findFirst({
      where: {
        currentStage: (await this.getStageConfigById(id)).stageName as any,
      },
    });

    if (ecoWithStage) {
      throw new AppError(
        "Cannot delete stage with active ECOs",
        HTTP_STATUS.CONFLICT,
        ErrorCode.CONFLICT
      );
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
      throw new AppError(
        "One or more stage IDs not found",
        HTTP_STATUS.NOT_FOUND,
        ErrorCode.NOT_FOUND
      );
    }

    // Check for duplicate sequences
    const sequences = data.stages.map((s) => s.sequence);
    if (new Set(sequences).size !== sequences.length) {
      throw new AppError(
        "Duplicate sequences provided",
        HTTP_STATUS.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR
      );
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
