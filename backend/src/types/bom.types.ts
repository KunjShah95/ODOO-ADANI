import {z} from "zod";

export const CreateBOMComponentSchema = z.object({
    componentProductId: z.string().min(1, "Component product ID required"),
  quantity: z.number().min(0.1, "Quantity must be greater than 0"),
});

export const CreateBOMOperationSchema = z.object({
    operationName: z.string().min(1, "Operation name required"),
     timeMinutes: z.number().min(1, "Time must be at least 1 minute"),
});

export const CreateBOMSchema = z.object({
  productId: z.string().min(1, "Product ID required"),
  components: z.array(CreateBOMComponentSchema).optional().default([]),
  operations: z.array(CreateBOMOperationSchema).optional().default([]),
});

export const UpdateBOMSchema = z.object({
  components: z.array(CreateBOMComponentSchema).optional(),
  operations: z.array(CreateBOMOperationSchema).optional(),
});

export type CreateBOM = z.infer<typeof CreateBOMSchema>;
export type UpdateBOM = z.infer<typeof UpdateBOMSchema>;
export type CreateBOMComponent = z.infer<typeof CreateBOMComponentSchema>;
export type CreateBOMOperation = z.infer<typeof CreateBOMOperationSchema>;

