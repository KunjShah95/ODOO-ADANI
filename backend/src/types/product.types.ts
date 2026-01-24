import { z } from "zod";

export const CreateProductSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  salePrice: z.number().nonnegative("Sale price must be non-negative"),
  costPrice: z.number().nonnegative("Cost price must be non-negative"),
});

export const UpdateProductSchema = z.object({
  name: z.string().min(2).optional(),
  salePrice: z.number().nonnegative().optional(),
  costPrice: z.number().nonnegative().optional(),
  status: z.enum(["ACTIVE", "ARCHIVED"]).optional(),
});

export type CreateProduct = z.infer<typeof CreateProductSchema>;
export type UpdateProduct = z.infer<typeof UpdateProductSchema>;
