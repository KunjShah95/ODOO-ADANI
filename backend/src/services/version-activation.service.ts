/**
 * Version Activation Transaction Service
 * ----------------------------------------
 * Handles atomic version creation and archival when ECO reaches DONE stage.
 * Supports both Product and BOM version activation.
 */

import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { AuditAction, AuditEntityType, EcoType, VersionStatus, BomStatus } from "@prisma/client";

export interface VersionActivationResult {
    success: boolean;
    ecoId: string;
    ecoType: EcoType;
    newVersionId?: string;
    newVersionNumber?: number;
    archivedVersionId?: string;
    auditLogIds: string[];
}

export interface ProductChanges {
    salePrice?: number;
    costPrice?: number;
}

export interface BOMChanges {
    components?: Array<{
        componentProductId: string;
        quantity: number;
    }>;
    operations?: Array<{
        operationName: string;
        timeMinutes: number;
    }>;
}

export class VersionActivationService {
    /**
     * Main method to activate a new version when ECO is approved to DONE
     * Runs atomically in a transaction
     */
    async activateVersion(eco: {
        id: string;
        ecoType: EcoType;
        productId?: string | null;
        bomId?: string | null;
        changesData: any;
        versionUpdate: boolean;
    }, userId: string): Promise<VersionActivationResult> {
        // Validate ECO has necessary data
        if (!eco.versionUpdate) {
            return {
                success: true,
                ecoId: eco.id,
                ecoType: eco.ecoType,
                auditLogIds: [],
            };
        }

        if (eco.ecoType === EcoType.PRODUCT) {
            return await this.activateProductVersion(eco, userId);
        } else if (eco.ecoType === EcoType.BOM) {
            return await this.activateBOMVersion(eco, userId);
        }

        throw new AppError(
            "Invalid ECO type for version activation",
            HTTP_STATUS.BAD_REQUEST,
            ErrorCode.VALIDATION_ERROR
        );
    }

    /**
     * Create new product version and archive old one
     */
    private async activateProductVersion(eco: {
        id: string;
        ecoType: EcoType;
        productId?: string | null;
        changesData: any;
    }, userId: string): Promise<VersionActivationResult> {
        if (!eco.productId) {
            throw new AppError(
                "Product ID required for PRODUCT ECO activation",
                HTTP_STATUS.BAD_REQUEST,
                ErrorCode.VALIDATION_ERROR
            );
        }

        const auditLogIds: string[] = [];

        const result = await prisma.$transaction(async (tx) => {
            // Get current product with active version
            const product = await tx.product.findUnique({
                where: { id: eco.productId! },
                include: {
                    versions: {
                        where: { status: VersionStatus.ACTIVE },
                        orderBy: { versionNumber: "desc" },
                        take: 1,
                    },
                },
            });

            if (!product) {
                throw new AppError(
                    "Product not found",
                    HTTP_STATUS.NOT_FOUND,
                    ErrorCode.NOT_FOUND
                );
            }

            const oldVersion = product.versions[0];
            const changes = eco.changesData as ProductChanges || {};
            const newVersionNumber = (oldVersion?.versionNumber || 0) + 1;

            // Create new version
            const newVersion = await tx.productVersion.create({
                data: {
                    productId: product.id,
                    versionNumber: newVersionNumber,
                    salePrice: changes.salePrice ?? oldVersion?.salePrice ?? 0,
                    costPrice: changes.costPrice ?? oldVersion?.costPrice ?? 0,
                    status: VersionStatus.ACTIVE,
                },
            });

            // Archive old version if exists
            let archivedVersionId: string | undefined;
            if (oldVersion) {
                await tx.productVersion.update({
                    where: { id: oldVersion.id },
                    data: { status: VersionStatus.ARCHIVED },
                });
                archivedVersionId = oldVersion.id;
            }

            // Update product currentVersion
            await tx.product.update({
                where: { id: product.id },
                data: { currentVersion: newVersionNumber },
            });

            // Create audit log for activation
            const activateLog = await tx.auditLog.create({
                data: {
                    entityType: AuditEntityType.PRODUCT,
                    entityId: product.id,
                    action: AuditAction.ACTIVATE,
                    changedBy: userId,
                    oldValue: oldVersion ? {
                        versionNumber: oldVersion.versionNumber,
                        salePrice: oldVersion.salePrice,
                        costPrice: oldVersion.costPrice,
                    } : null,
                    newValue: {
                        versionNumber: newVersion.versionNumber,
                        salePrice: newVersion.salePrice,
                        costPrice: newVersion.costPrice,
                    },
                },
            });
            auditLogIds.push(activateLog.id);

            // Create audit log for archival if applicable
            if (archivedVersionId) {
                const archiveLog = await tx.auditLog.create({
                    data: {
                        entityType: AuditEntityType.PRODUCT,
                        entityId: product.id,
                        action: AuditAction.ARCHIVE,
                        changedBy: userId,
                        oldValue: { versionNumber: oldVersion!.versionNumber, status: "ACTIVE" },
                        newValue: { versionNumber: oldVersion!.versionNumber, status: "ARCHIVED" },
                    },
                });
                auditLogIds.push(archiveLog.id);
            }

            return {
                newVersionId: newVersion.id,
                newVersionNumber: newVersion.versionNumber,
                archivedVersionId,
            };
        });

        return {
            success: true,
            ecoId: eco.id,
            ecoType: eco.ecoType,
            newVersionId: result.newVersionId,
            newVersionNumber: result.newVersionNumber,
            archivedVersionId: result.archivedVersionId,
            auditLogIds,
        };
    }

    /**
     * Create new BOM version (duplicate with changes) and archive old one
     */
    private async activateBOMVersion(eco: {
        id: string;
        ecoType: EcoType;
        bomId?: string | null;
        productId?: string | null;
        changesData: any;
    }, userId: string): Promise<VersionActivationResult> {
        if (!eco.bomId && !eco.productId) {
            throw new AppError(
                "BOM ID or Product ID required for BOM ECO activation",
                HTTP_STATUS.BAD_REQUEST,
                ErrorCode.VALIDATION_ERROR
            );
        }

        const auditLogIds: string[] = [];

        const result = await prisma.$transaction(async (tx) => {
            // Get current BOM with components and operations
            let oldBOM = eco.bomId
                ? await tx.bom.findUnique({
                    where: { id: eco.bomId },
                    include: {
                        components: true,
                        operations: true,
                        product: true,
                    },
                })
                : await tx.bom.findFirst({
                    where: { productId: eco.productId!, status: BomStatus.ACTIVE },
                    orderBy: { bomVersion: "desc" },
                    include: {
                        components: true,
                        operations: true,
                        product: true,
                    },
                });

            if (!oldBOM) {
                throw new AppError(
                    "BOM not found",
                    HTTP_STATUS.NOT_FOUND,
                    ErrorCode.NOT_FOUND
                );
            }

            const changes = eco.changesData as BOMChanges || {};
            const newBOMVersion = oldBOM.bomVersion + 1;

            // Create new BOM
            const newBOM = await tx.bom.create({
                data: {
                    productId: oldBOM.productId,
                    bomVersion: newBOMVersion,
                    status: BomStatus.ACTIVE,
                    createdBy: userId,
                },
            });

            // Create components (use changes if provided, otherwise copy from old)
            const newComponents = changes.components || oldBOM.components.map((c) => ({
                componentProductId: c.componentProductId,
                quantity: c.quantity,
            }));

            for (const comp of newComponents) {
                await tx.bomComponent.create({
                    data: {
                        bomId: newBOM.id,
                        componentProductId: comp.componentProductId,
                        quantity: comp.quantity,
                    },
                });
            }

            // Create operations (use changes if provided, otherwise copy from old)
            const newOperations = changes.operations || oldBOM.operations.map((o) => ({
                operationName: o.operationName,
                timeMinutes: o.timeMinutes,
            }));

            for (const op of newOperations) {
                await tx.bomOperation.create({
                    data: {
                        bomId: newBOM.id,
                        operationName: op.operationName,
                        timeMinutes: op.timeMinutes,
                    },
                });
            }

            // Archive old BOM
            await tx.bom.update({
                where: { id: oldBOM.id },
                data: { status: BomStatus.ARCHIVED },
            });

            // Create audit log for activation
            const activateLog = await tx.auditLog.create({
                data: {
                    entityType: AuditEntityType.BOM,
                    entityId: newBOM.id,
                    action: AuditAction.ACTIVATE,
                    changedBy: userId,
                    oldValue: {
                        bomId: oldBOM.id,
                        bomVersion: oldBOM.bomVersion,
                        componentCount: oldBOM.components.length,
                        operationCount: oldBOM.operations.length,
                    },
                    newValue: {
                        bomId: newBOM.id,
                        bomVersion: newBOMVersion,
                        componentCount: newComponents.length,
                        operationCount: newOperations.length,
                    },
                },
            });
            auditLogIds.push(activateLog.id);

            // Create audit log for archival
            const archiveLog = await tx.auditLog.create({
                data: {
                    entityType: AuditEntityType.BOM,
                    entityId: oldBOM.id,
                    action: AuditAction.ARCHIVE,
                    changedBy: userId,
                    oldValue: { bomVersion: oldBOM.bomVersion, status: "ACTIVE" },
                    newValue: { bomVersion: oldBOM.bomVersion, status: "ARCHIVED" },
                },
            });
            auditLogIds.push(archiveLog.id);

            return {
                newVersionId: newBOM.id,
                newVersionNumber: newBOMVersion,
                archivedVersionId: oldBOM.id,
            };
        });

        return {
            success: true,
            ecoId: eco.id,
            ecoType: eco.ecoType,
            newVersionId: result.newVersionId,
            newVersionNumber: result.newVersionNumber,
            archivedVersionId: result.archivedVersionId,
            auditLogIds,
        };
    }
}

export const versionActivationService = new VersionActivationService();
