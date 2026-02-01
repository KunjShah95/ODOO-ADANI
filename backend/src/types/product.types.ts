// src/types/product.types.ts

import { z } from "zod";

export const CreateProductSchema = z.object({
    name: z.string().min(1, "Product name is required").max(255, "Product name must be less than 255 characters"),
    salePrice: z.number().min(0, "Sale price must be non-negative").optional().default(0),
    costPrice: z.number().min(0, "Cost price must be non-negative").optional().default(0),
});

export const UpdateProductSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    status: z.enum(["ACTIVE", "ARCHIVED", "DRAFT"]).optional(),
    salePrice: z.number().min(0).optional(),
    costPrice: z.number().min(0).optional(),
});

export type CreateProduct = z.infer<typeof CreateProductSchema>;
export type UpdateProduct = z.infer<typeof UpdateProductSchema>;
