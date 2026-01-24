/**
 * Audit Middleware
 * -----------------
 * Express middleware for automatic audit logging on mutating endpoints
 */

import { Request, Response, NextFunction } from "express";
import { AuditAction, AuditEntityType } from "@prisma/client";
import { auditLoggerService } from "../services/audit-logger.service.js";

// Extend Express Request to include audit context
declare global {
    namespace Express {
        interface Request {
            auditContext?: {
                entityType: AuditEntityType;
                entityId?: string;
                action: AuditAction;
                oldValue?: Record<string, any>;
            };
        }
    }
}

/**
 * Extract entity type from URL path
 */
function getEntityTypeFromPath(path: string): AuditEntityType | null {
    if (path.includes("/products")) return AuditEntityType.PRODUCT;
    if (path.includes("/boms")) return AuditEntityType.BOM;
    if (path.includes("/ecos")) return AuditEntityType.ECO;
    if (path.includes("/users")) return AuditEntityType.USER;
    return null;
}

/**
 * Determine audit action from HTTP method and path
 */
function getAuditAction(method: string, path: string): AuditAction | null {
    if (method === "POST") return AuditAction.CREATE;
    if (method === "PATCH" || method === "PUT") {
        if (path.includes("/approve")) return AuditAction.APPROVE;
        if (path.includes("/reject")) return AuditAction.REJECT;
        if (path.includes("/archive")) return AuditAction.ARCHIVE;
        return AuditAction.UPDATE;
    }
    if (method === "DELETE") return AuditAction.ARCHIVE;
    return null;
}

/**
 * Extract entity ID from request params
 */
function getEntityId(req: Request): string | undefined {
    return req.params.id || req.params.ecoId || req.params.productId || req.params.bomId;
}

/**
 * Middleware to set up audit context before route handler
 */
export function auditContextMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const entityType = getEntityTypeFromPath(req.path);
    const action = getAuditAction(req.method, req.path);

    if (entityType && action) {
        req.auditContext = {
            entityType,
            entityId: getEntityId(req),
            action,
        };
    }

    next();
}

/**
 * Response interceptor to capture audit data after successful mutations
 */
export function auditResponseMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override json method to capture response data
    res.json = function (data: any) {
        // Only audit successful mutations
        if (
            req.auditContext &&
            res.statusCode >= 200 &&
            res.statusCode < 300 &&
            ["POST", "PATCH", "PUT", "DELETE"].includes(req.method)
        ) {
            // Fire and forget audit log (don't block response)
            setImmediate(async () => {
                try {
                    const entityId =
                        req.auditContext!.entityId ||
                        data?.id ||
                        data?.data?.id;

                    if (entityId) {
                        await auditLoggerService.log({
                            entityType: req.auditContext!.entityType,
                            entityId,
                            action: req.auditContext!.action,
                            changedBy: req.userId || "system",
                            oldValue: req.auditContext!.oldValue || null,
                            newValue: sanitizeForAudit(data?.data || data),
                        });
                    }
                } catch (error) {
                    console.error("Audit log error:", error);
                }
            });
        }

        return originalJson(data);
    };

    next();
}

/**
 * Sanitize data for audit logging (remove sensitive fields)
 */
function sanitizeForAudit(data: any): Record<string, any> | null {
    if (!data || typeof data !== "object") return null;

    const sanitized = { ...data };

    // Remove sensitive fields
    delete sanitized.passwordHash;
    delete sanitized.password;
    delete sanitized.token;
    delete sanitized.refreshToken;

    // Limit nested object depth
    for (const key of Object.keys(sanitized)) {
        if (typeof sanitized[key] === "object" && sanitized[key] !== null) {
            if (Array.isArray(sanitized[key])) {
                sanitized[key] = `[Array of ${sanitized[key].length} items]`;
            } else {
                sanitized[key] = `[Object]`;
            }
        }
    }

    return sanitized;
}

/**
 * Create audit middleware for specific entity type
 */
export function createAuditMiddleware(entityType: AuditEntityType) {
    return (req: Request, res: Response, next: NextFunction) => {
        const action = getAuditAction(req.method, req.path);

        if (action) {
            req.auditContext = {
                entityType,
                entityId: getEntityId(req),
                action,
            };
        }

        next();
    };
}
