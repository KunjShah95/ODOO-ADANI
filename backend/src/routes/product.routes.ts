import { Router, Request, Response, NextFunction } from "express";
import { asyncHandler } from "../middleware/async-error.middleware.js";
import { productController } from "../controllers/product.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router();

router.use(authenticateToken);

// Middleware to conditionally use multer only for multipart/form-data
const optionalFileUpload = (req: Request, res: Response, next: NextFunction) => {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    return upload.single("file")(req, res, next);
  }
  // For JSON requests, skip multer and let express.json() handle it
  next();
};

router.post(
  "/",
  optionalFileUpload,
  asyncHandler((req: Request, res: Response) =>
    productController.createProduct(req, res)
  )
);
router.get(
  "/",
  asyncHandler((req: Request, res: Response) =>
    productController.listProducts(req, res)
  )
);
router.get(
  "/active",
  asyncHandler((req: Request, res: Response) =>
    productController.getActiveProducts(req, res)
  )
);
router.get(
  "/:id",
  asyncHandler((req: Request, res: Response) =>
    productController.getProductById(req, res)
  )
);
router.get(
  "/:id/versions",
  asyncHandler((req: Request, res: Response) =>
    productController.getProductVersions(req, res)
  )
);
router.patch(
  "/:id",
  asyncHandler((req: Request, res: Response) =>
    productController.updateProduct(req, res)
  )
);
router.delete(
  "/:id",
  asyncHandler((req: Request, res: Response) =>
    productController.deleteProduct(req, res)
  )
);

export default router;
