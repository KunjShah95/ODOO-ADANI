/**
 * Diff Engine Service
 * ---------------------
 * Compares old vs new states for ECOs
 * Supports Product price diffs and BOM component-level diffing
 */

import { prisma } from "../db/prisma.js";
import { AppError } from "../errors/app-error.js";
import { ErrorCode } from "../errors/error-codes.js";
import { HTTP_STATUS } from "../errors/http-status.js";
import { EcoType } from "@prisma/client";

export interface PriceDiff {
    field: string;
    old: number | null;
    new: number | null;
    changed: boolean;
    delta: number | null;
    deltaPercent: number | null;
    indicator: "INCREASED" | "DECREASED" | "UNCHANGED";
}

export interface ComponentDiff {
    componentProductId: string;
    componentName: string;
    action: "ADDED" | "REMOVED" | "CHANGED" | "UNCHANGED";
    oldQuantity: number | null;
    newQuantity: number | null;
    delta: number | null;
    deltaPercent: number | null;
}

export interface OperationDiff {
    operationName: string;
    action: "ADDED" | "REMOVED" | "CHANGED" | "UNCHANGED";
    oldTimeMinutes: number | null;
    newTimeMinutes: number | null;
    delta: number | null;
    deltaPercent: number | null;
}

export interface ProductDiffResult {
    type: "PRODUCT";
    productId: string;
    productName: string;
    currentVersion: number;
    priceChanges: PriceDiff[];
    summary: {
        totalChanges: number;
        increases: number;
        decreases: number;
    };
}

export interface BOMDiffResult {
    type: "BOM";
    bomId: string;
    productId: string;
    productName: string;
    currentVersion: number;
    components: {
        added: ComponentDiff[];
        removed: ComponentDiff[];
        changed: ComponentDiff[];
        unchanged: ComponentDiff[];
    };
    operations: {
        added: OperationDiff[];
        removed: OperationDiff[];
        changed: OperationDiff[];
        unchanged: OperationDiff[];
    };
    summary: {
        componentsAdded: number;
        componentsRemoved: number;
        componentsChanged: number;
        operationsAdded: number;
        operationsRemoved: number;
        operationsChanged: number;
    };
}

export type DiffResult = ProductDiffResult | BOMDiffResult | null;

export class DiffEngineService {
    /**
     * Generate complete diff for an ECO
     */
    async generateDiff(ecoId: string): Promise<DiffResult> {
        const eco = await prisma.eco.findUnique({
            where: { id: ecoId },
            include: {
                product: {
                    include: {
                        versions: {
                            where: { status: "ACTIVE" },
                            orderBy: { versionNumber: "desc" },
                            take: 1,
                        },
                    },
                },
                bom: {
                    include: {
                        components: {
                            include: { componentProduct: true },
                        },
                        operations: true,
                        product: true,
                    },
                },
            },
        });

        if (!eco) {
            throw new AppError("ECO not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        if (eco.ecoType === EcoType.PRODUCT) {
            return this.generateProductDiff(eco);
        } else if (eco.ecoType === EcoType.BOM) {
            return this.generateBOMDiff(eco);
        }

        return null;
    }

    /**
     * Generate product price diff
     */
    private generateProductDiff(eco: any): ProductDiffResult {
        const product = eco.product;
        if (!product) {
            throw new AppError(
                "Product not found for ECO",
                HTTP_STATUS.NOT_FOUND,
                ErrorCode.NOT_FOUND
            );
        }

        const currentVersion = product.versions[0];
        const changes = (eco.changesData || {}) as Record<string, any>;

        const priceChanges: PriceDiff[] = [];

        // Sale Price diff
        const salePriceDiff = this.calculatePriceDiff(
            "salePrice",
            currentVersion?.salePrice ?? null,
            changes.salePrice ?? null
        );
        priceChanges.push(salePriceDiff);

        // Cost Price diff
        const costPriceDiff = this.calculatePriceDiff(
            "costPrice",
            currentVersion?.costPrice ?? null,
            changes.costPrice ?? null
        );
        priceChanges.push(costPriceDiff);

        // Summary
        const summary = {
            totalChanges: priceChanges.filter((p) => p.changed).length,
            increases: priceChanges.filter((p) => p.indicator === "INCREASED").length,
            decreases: priceChanges.filter((p) => p.indicator === "DECREASED").length,
        };

        return {
            type: "PRODUCT",
            productId: product.id,
            productName: product.name,
            currentVersion: product.currentVersion,
            priceChanges,
            summary,
        };
    }

    /**
     * Generate BOM component-level diff
     */
    private generateBOMDiff(eco: any): BOMDiffResult {
        const bom = eco.bom;
        if (!bom) {
            throw new AppError(
                "BOM not found for ECO",
                HTTP_STATUS.NOT_FOUND,
                ErrorCode.NOT_FOUND
            );
        }

        const changes = (eco.changesData || {}) as {
            components?: Array<{ componentProductId: string; quantity: number }>;
            operations?: Array<{ operationName: string; timeMinutes: number }>;
        };

        // Build maps for comparison
        const oldComponentsMap = new Map(
            bom.components.map((c: any) => [c.componentProductId, c])
        );

        const newComponentsMap = new Map(
            (changes.components || []).map((c) => [c.componentProductId, c])
        );

        // Component diffs
        const componentDiffs = this.diffComponents(oldComponentsMap, newComponentsMap, bom.components);

        // Operations diff
        const oldOpsMap = new Map(
            bom.operations.map((o: any) => [o.operationName, o])
        );

        const newOpsMap = new Map(
            (changes.operations || []).map((o) => [o.operationName, o])
        );

        const operationDiffs = this.diffOperations(oldOpsMap, newOpsMap);

        // Summary
        const summary = {
            componentsAdded: componentDiffs.added.length,
            componentsRemoved: componentDiffs.removed.length,
            componentsChanged: componentDiffs.changed.length,
            operationsAdded: operationDiffs.added.length,
            operationsRemoved: operationDiffs.removed.length,
            operationsChanged: operationDiffs.changed.length,
        };

        return {
            type: "BOM",
            bomId: bom.id,
            productId: bom.productId,
            productName: bom.product?.name || "Unknown",
            currentVersion: bom.bomVersion,
            components: componentDiffs,
            operations: operationDiffs,
            summary,
        };
    }

    /**
     * Calculate price diff with indicators
     */
    private calculatePriceDiff(
        field: string,
        oldVal: number | null,
        newVal: number | null
    ): PriceDiff {
        const changed = oldVal !== newVal && newVal !== null;
        let delta: number | null = null;
        let deltaPercent: number | null = null;
        let indicator: "INCREASED" | "DECREASED" | "UNCHANGED" = "UNCHANGED";

        if (changed && oldVal !== null && newVal !== null) {
            delta = newVal - oldVal;
            deltaPercent = oldVal !== 0 ? ((delta / oldVal) * 100) : null;
            indicator = delta > 0 ? "INCREASED" : delta < 0 ? "DECREASED" : "UNCHANGED";
        } else if (changed && oldVal === null && newVal !== null) {
            delta = newVal;
            indicator = "INCREASED";
        }

        return {
            field,
            old: oldVal,
            new: newVal,
            changed,
            delta,
            deltaPercent: deltaPercent !== null ? Math.round(deltaPercent * 100) / 100 : null,
            indicator,
        };
    }

    /**
     * Diff component lists
     */
    private diffComponents(
        oldMap: Map<string, any>,
        newMap: Map<string, { componentProductId: string; quantity: number }>,
        oldComponents: any[]
    ): {
        added: ComponentDiff[];
        removed: ComponentDiff[];
        changed: ComponentDiff[];
        unchanged: ComponentDiff[];
    } {
        const added: ComponentDiff[] = [];
        const removed: ComponentDiff[] = [];
        const changed: ComponentDiff[] = [];
        const unchanged: ComponentDiff[] = [];

        // If no new components provided, return all as unchanged
        if (newMap.size === 0) {
            for (const [id, comp] of oldMap) {
                unchanged.push({
                    componentProductId: id,
                    componentName: comp.componentProduct?.name || id,
                    action: "UNCHANGED",
                    oldQuantity: comp.quantity,
                    newQuantity: comp.quantity,
                    delta: null,
                    deltaPercent: null,
                });
            }
            return { added, removed, changed, unchanged };
        }

        // Check for added and changed
        for (const [id, newComp] of newMap) {
            const oldComp = oldMap.get(id);

            if (!oldComp) {
                // Added
                added.push({
                    componentProductId: id,
                    componentName: id, // Would need to fetch product name
                    action: "ADDED",
                    oldQuantity: null,
                    newQuantity: newComp.quantity,
                    delta: newComp.quantity,
                    deltaPercent: null,
                });
            } else if (oldComp.quantity !== newComp.quantity) {
                // Changed
                const delta = newComp.quantity - oldComp.quantity;
                const deltaPercent = oldComp.quantity !== 0
                    ? (delta / oldComp.quantity) * 100
                    : null;

                changed.push({
                    componentProductId: id,
                    componentName: oldComp.componentProduct?.name || id,
                    action: "CHANGED",
                    oldQuantity: oldComp.quantity,
                    newQuantity: newComp.quantity,
                    delta,
                    deltaPercent: deltaPercent !== null ? Math.round(deltaPercent * 100) / 100 : null,
                });
            } else {
                // Unchanged
                unchanged.push({
                    componentProductId: id,
                    componentName: oldComp.componentProduct?.name || id,
                    action: "UNCHANGED",
                    oldQuantity: oldComp.quantity,
                    newQuantity: newComp.quantity,
                    delta: null,
                    deltaPercent: null,
                });
            }
        }

        // Check for removed
        for (const [id, oldComp] of oldMap) {
            if (!newMap.has(id)) {
                removed.push({
                    componentProductId: id,
                    componentName: oldComp.componentProduct?.name || id,
                    action: "REMOVED",
                    oldQuantity: oldComp.quantity,
                    newQuantity: null,
                    delta: -oldComp.quantity,
                    deltaPercent: null,
                });
            }
        }

        return { added, removed, changed, unchanged };
    }

    /**
     * Diff operations lists
     */
    private diffOperations(
        oldMap: Map<string, any>,
        newMap: Map<string, { operationName: string; timeMinutes: number }>
    ): {
        added: OperationDiff[];
        removed: OperationDiff[];
        changed: OperationDiff[];
        unchanged: OperationDiff[];
    } {
        const added: OperationDiff[] = [];
        const removed: OperationDiff[] = [];
        const changed: OperationDiff[] = [];
        const unchanged: OperationDiff[] = [];

        // If no new operations provided, return all as unchanged
        if (newMap.size === 0) {
            for (const [name, op] of oldMap) {
                unchanged.push({
                    operationName: name,
                    action: "UNCHANGED",
                    oldTimeMinutes: op.timeMinutes,
                    newTimeMinutes: op.timeMinutes,
                    delta: null,
                    deltaPercent: null,
                });
            }
            return { added, removed, changed, unchanged };
        }

        // Check for added and changed
        for (const [name, newOp] of newMap) {
            const oldOp = oldMap.get(name);

            if (!oldOp) {
                added.push({
                    operationName: name,
                    action: "ADDED",
                    oldTimeMinutes: null,
                    newTimeMinutes: newOp.timeMinutes,
                    delta: newOp.timeMinutes,
                    deltaPercent: null,
                });
            } else if (oldOp.timeMinutes !== newOp.timeMinutes) {
                const delta = newOp.timeMinutes - oldOp.timeMinutes;
                const deltaPercent = oldOp.timeMinutes !== 0
                    ? (delta / oldOp.timeMinutes) * 100
                    : null;

                changed.push({
                    operationName: name,
                    action: "CHANGED",
                    oldTimeMinutes: oldOp.timeMinutes,
                    newTimeMinutes: newOp.timeMinutes,
                    delta,
                    deltaPercent: deltaPercent !== null ? Math.round(deltaPercent * 100) / 100 : null,
                });
            } else {
                unchanged.push({
                    operationName: name,
                    action: "UNCHANGED",
                    oldTimeMinutes: oldOp.timeMinutes,
                    newTimeMinutes: newOp.timeMinutes,
                    delta: null,
                    deltaPercent: null,
                });
            }
        }

        // Check for removed
        for (const [name, oldOp] of oldMap) {
            if (!newMap.has(name)) {
                removed.push({
                    operationName: name,
                    action: "REMOVED",
                    oldTimeMinutes: oldOp.timeMinutes,
                    newTimeMinutes: null,
                    delta: -oldOp.timeMinutes,
                    deltaPercent: null,
                });
            }
        }

        return { added, removed, changed, unchanged };
    }

    /**
     * Generate side-by-side comparison view
     */
    async generateComparison(ecoId: string): Promise<{
        eco: any;
        oldState: any;
        newState: any;
        diff: DiffResult;
    }> {
        const eco = await prisma.eco.findUnique({
            where: { id: ecoId },
            include: {
                product: {
                    include: {
                        versions: {
                            orderBy: { versionNumber: "desc" },
                            take: 2,
                        },
                    },
                },
                bom: {
                    include: {
                        components: {
                            include: { componentProduct: true },
                        },
                        operations: true,
                        product: true,
                    },
                },
                user: true,
                approvals: true,
            },
        });

        if (!eco) {
            throw new AppError("ECO not found", HTTP_STATUS.NOT_FOUND, ErrorCode.NOT_FOUND);
        }

        const diff = await this.generateDiff(ecoId);

        let oldState: any = null;
        let newState: any = null;

        if (eco.ecoType === EcoType.PRODUCT && eco.product) {
            const activeVersion = eco.product.versions[0];
            oldState = {
                type: "PRODUCT",
                productId: eco.product.id,
                productName: eco.product.name,
                version: activeVersion?.versionNumber,
                salePrice: activeVersion?.salePrice,
                costPrice: activeVersion?.costPrice,
            };

            const changes = eco.changesData as Record<string, any> || {};
            newState = {
                type: "PRODUCT",
                productId: eco.product.id,
                productName: eco.product.name,
                version: (activeVersion?.versionNumber || 0) + 1,
                salePrice: changes.salePrice ?? activeVersion?.salePrice,
                costPrice: changes.costPrice ?? activeVersion?.costPrice,
            };
        } else if (eco.ecoType === EcoType.BOM && eco.bom) {
            oldState = {
                type: "BOM",
                bomId: eco.bom.id,
                bomVersion: eco.bom.bomVersion,
                components: eco.bom.components.map((c: any) => ({
                    productId: c.componentProductId,
                    productName: c.componentProduct?.name,
                    quantity: c.quantity,
                })),
                operations: eco.bom.operations.map((o: any) => ({
                    name: o.operationName,
                    timeMinutes: o.timeMinutes,
                })),
            };

            const changes = eco.changesData as { components?: any[]; operations?: any[] } || {};
            newState = {
                type: "BOM",
                bomId: eco.bom.id,
                bomVersion: eco.bom.bomVersion + 1,
                components: changes.components || oldState.components,
                operations: changes.operations || oldState.operations,
            };
        }

        return {
            eco: {
                id: eco.id,
                title: eco.title,
                description: eco.description,
                ecoType: eco.ecoType,
                currentStage: eco.currentStage,
                createdBy: eco.user?.name || eco.user?.email,
                createdAt: eco.createdAt,
            },
            oldState,
            newState,
            diff,
        };
    }
}

export const diffEngineService = new DiffEngineService();
