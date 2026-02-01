import { Request, Response } from "express";
import fs from "fs";
import { productService } from "../services/product.service.js";
import {
  CreateProductSchema,
  UpdateProductSchema,
} from "../types/product.types.js";
import { formatZodError } from "../utils/format-zod-error.js";
import { HTTP_STATUS } from "../errors/http-status.js";

export class ProductController {
  async createProduct(req: Request, res: Response) {
    // Determine source of data (JSON body or FormData fields)
    const file = (req as any).file;

    let productData = req.body;
    if (file) {
      // File was uploaded, data is in FormData
      if (req.body.product) {
        productData = JSON.parse(req.body.product);
      } else {
        // Fallback: try to parse req.body.data
        try {
          productData = JSON.parse(req.body.data || '{}');
        } catch (e) {
          // If parsing fails, use req.body directly
          productData = req.body;
        }
      }
    }
    // If no file, productData is already req.body (parsed by express.json())

    const validation = CreateProductSchema.safeParse(productData);

    if (!validation.success) {
      if (file) {
        // Cleanup uploaded file if validation fails
        try {
          fs.unlinkSync(file.path);
        } catch (cleanupError) {
          console.error("Failed to cleanup uploaded file:", cleanupError);
        }
      }
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const product = await productService.createProduct(
      validation.data,
      req.userId!
    );
    res.status(HTTP_STATUS.CREATED).json(product);
  }

  async listProducts(req: Request, res: Response) {
    const products = await productService.listProducts();
    res.json(products);
  }

  async getProductById(req: Request, res: Response) {
    const product = await productService.getProductById(req.params.id as string);
    res.json(product);
  }

  async getActiveProducts(req: Request, res: Response) {
    const products = await productService.getActiveProducts();
    res.json(products);
  }

  async updateProduct(req: Request, res: Response) {
    const validation = UpdateProductSchema.safeParse(req.body);

    if (!validation.success) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ errors: formatZodError(validation.error) });
    }

    const product = await productService.updateProduct(
      req.params.id as string,
      validation.data,
      req.userId!
    );
    res.json(product);
  }

  async deleteProduct(req: Request, res: Response) {
    const result = await productService.deleteProduct(req.params.id as string, req.userId!);
    res.json(result);
  }

  async getProductVersions(req: Request, res: Response) {
    const versions = await productService.getProductVersions(req.params.id as string);
    res.json(versions);
  }
}

export const productController = new ProductController();
