/**
 * Audit Logger Service
 * ----------------------
 * Centralized service for creating audit log entries
 * Provides helper methods for common audit operations
 */

import { prisma } from "../db/prisma.js";
import { AuditAction, AuditEntityType } from "@prisma/client";

export interface CreateAuditLogParams {
    entityType: AuditEntityType;
    entityId: string;
    action: AuditAction;
    changedBy: string;
    oldValue?: Record<string, any> | null;
    newValue?: Record<string, any> | null;
}

export interface AuditContext {
    userId: string;
    action: AuditAction;
}

export class AuditLoggerService {
    /**
     * Create a new audit log entry
     */
    async log(params: CreateAuditLogParams): Promise<string> {
        const entry = await prisma.auditLog.create({
            data: {
                entityType: params.entityType,
                entityId: params.entityId,
                action: params.action,
                changedBy: params.changedBy,
                oldValue: params.oldValue || null,
                newValue: params.newValue || null,
            },
        });

        return entry.id;
    }

    /**
     * Log a CREATE action
     */
    async logCreate(
        entityType: AuditEntityType,
        entityId: string,
        changedBy: string,
        newValue: Record<string, any>
    ): Promise<string> {
        return this.log({
            entityType,
            entityId,
            action: AuditAction.CREATE,
            changedBy,
            newValue,
        });
    }

    /**
     * Log an UPDATE action
     */
    async logUpdate(
        entityType: AuditEntityType,
        entityId: string,
        changedBy: string,
        oldValue: Record<string, any>,
        newValue: Record<string, any>
    ): Promise<string> {
        return this.log({
            entityType,
            entityId,
            action: AuditAction.UPDATE,
            changedBy,
            oldValue,
            newValue,
        });
    }

    /**
     * Log an APPROVE action
     */
    async logApprove(
        entityId: string,
        changedBy: string,
        details: {
            fromStage: string;
            toStage: string;
            notes?: string;
        }
    ): Promise<string> {
        return this.log({
            entityType: AuditEntityType.ECO,
            entityId,
            action: AuditAction.APPROVE,
            changedBy,
            oldValue: { stage: details.fromStage },
            newValue: { stage: details.toStage, notes: details.notes },
        });
    }

    /**
     * Log a REJECT action
     */
    async logReject(
        entityId: string,
        changedBy: string,
        details: {
            stage: string;
            notes?: string;
        }
    ): Promise<string> {
        return this.log({
            entityType: AuditEntityType.ECO,
            entityId,
            action: AuditAction.REJECT,
            changedBy,
            oldValue: { stage: details.stage },
            newValue: { stage: "NEW", notes: details.notes, rejected: true },
        });
    }

    /**
     * Log an ACTIVATE action (version activation)
     */
    async logActivate(
        entityType: AuditEntityType,
        entityId: string,
        changedBy: string,
        oldVersion: Record<string, any>,
        newVersion: Record<string, any>
    ): Promise<string> {
        return this.log({
            entityType,
            entityId,
            action: AuditAction.ACTIVATE,
            changedBy,
            oldValue: oldVersion,
            newValue: newVersion,
        });
    }

    /**
     * Log an ARCHIVE action
     */
    async logArchive(
        entityType: AuditEntityType,
        entityId: string,
        changedBy: string,
        archivedData: Record<string, any>
    ): Promise<string> {
        return this.log({
            entityType,
            entityId,
            action: AuditAction.ARCHIVE,
            changedBy,
            oldValue: { ...archivedData, status: "ACTIVE" },
            newValue: { ...archivedData, status: "ARCHIVED" },
        });
    }

    /**
     * Get audit history for an entity
     */
    async getEntityHistory(
        entityType: AuditEntityType,
        entityId: string,
        options?: { limit?: number; offset?: number }
    ) {
        return prisma.auditLog.findMany({
            where: {
                entityType,
                entityId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
            take: options?.limit || 50,
            skip: options?.offset || 0,
        });
    }

    /**
     * Get recent audit logs by user
     */
    async getUserActivity(userId: string, limit = 20) {
        return prisma.auditLog.findMany({
            where: { changedBy: userId },
            orderBy: { createdAt: "desc" },
            take: limit,
        });
    }
}

export const auditLoggerService = new AuditLoggerService();
