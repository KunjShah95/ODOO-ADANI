# ODOO-ADANI Backend

Enterprise-grade supply chain management backend built with TypeScript, Express, PostgreSQL, and Prisma. Implements comprehensive error handling, validation pipelines, and health check systems for production-ready operations.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Project Structure](#project-structure)
3. [Architecture Overview](#architecture-overview)
4. [Data Flow](#data-flow)
5. [Validation Pipeline](#validation-pipeline)
6. [Error Handling Pipeline](#error-handling-pipeline)
7. [Health Check Endpoints](#health-check-endpoints)
8. [API Endpoints](#api-endpoints)
9. [Development](#development)

---

## Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
cd backend
npm install
```

### Environment Setup

Create `.env` file:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/odoo_adani
JWT_SECRET=your-secret-key-here
```

### Run Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3000`

### Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Create and apply migrations
npm run prisma:migrate

# Seed initial data
npm run prisma:seed

# View database UI
npm run prisma:studio
```

---

## Project Structure

```
backend/
├── src/
│   ├── app/
│   │   ├── app.ts              # Express app setup & route mounting
│   │   └── server.ts           # Server initialization & DB connection
│   │
│   ├── config/
│   │   ├── envconfig.ts        # Environment variables export
│   │   ├── get-env.ts          # Environment variable getter with validation
│   │   └── http.config.ts      # HTTP-related configurations
│   │
│   ├── controllers/            # Request handlers (8 controllers)
│   │   ├── auth.controller.ts
│   │   ├── bom.controller.ts
│   │   ├── eco.controller.ts
│   │   ├── product.controller.ts
│   │   ├── report.controller.ts
│   │   ├── stage.controller.ts
│   │   ├── stage-config.controller.ts
│   │   └── approval-rule.controller.ts
│   │
│   ├── routes/                 # API route definitions (9 routes)
│   │   ├── auth.routes.ts
│   │   ├── bom.routes.ts
│   │   ├── eco.routes.ts
│   │   ├── product.routes.ts
│   │   ├── report.routes.ts
│   │   ├── stage.routes.ts
│   │   ├── approval-rule.routes.ts
│   │   ├── audit.routes.ts
│   │   └── health.routes.ts
│   │
│   ├── services/               # Business logic layer
│   │   ├── auth.service.ts
│   │   ├── bom.service.ts
│   │   ├── eco.service.ts
│   │   ├── product.service.ts
│   │   └── report.service.ts
│   │
│   ├── middleware/             # Express middleware
│   │   ├── auth.middleware.ts         # JWT authentication & authorization
│   │   ├── error-handler.middleware.ts# Global error handler
│   │   └── async-error.middleware.ts  # Async error wrapper
│   │
│   ├── db/
│   │   └── prisma.ts          # Prisma Client instance
│   │
│   ├── types/                  # Zod validation schemas & TypeScript types
│   │   ├── auth.types.ts
│   │   ├── bom.types.ts
│   │   └── eco.types.ts
│   │
│   ├── errors/                 # Error handling utilities
│   │   ├── app-error.ts        # Custom error class
│   │   ├── error-codes.ts      # Error code enumerations
│   │   ├── http-status.ts      # HTTP status code constants
│   │   └── common-errors.ts    # Predefined error instances
│   │
│   ├── utils/
│   │   └── format-zod-error.ts # Zod error formatting utility
│   │
│   ├── validation/             # (Empty - validation in types/)
│   │
│   └── test-setup.ts           # Jest test configuration
│
├── prisma/
│   ├── schema.prisma           # Database schema definition
│   └── seed.ts                 # Database seeding script
│
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── jest.config.js              # Jest test configuration
├── HEALTH_ENDPOINTS.md         # Health check documentation
└── verify-db.ts                # Database verification script
```

---

## Architecture Overview

### Layered Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    API Requests                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Route Layer (routes/*.ts)                       │
│         - URL patterns & HTTP method mapping                 │
│         - Input validation via Zod schemas                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│         Controller Layer (controllers/*.ts)                  │
│         - Request/response handling                          │
│         - Validation error formatting                        │
│         - Delegate to services                               │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│          Service Layer (services/*.ts)                       │
│         - Business logic implementation                      │
│         - Database operations via Prisma                     │
│         - Data transformations                               │
│         - Error throwing (AppError instances)                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│           Database Layer (Prisma ORM)                        │
│         - PostgreSQL schema enforcement                      │
│         - Transaction support                                │
│         - Type-safe queries                                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│         Error Handler Middleware                             │
│         - Catches all errors (sync & async)                  │
│         - Formats AppError responses                         │
│         - Generic 500 for unknown errors                     │
└─────────────────────────────────────────────────────────────┘
```

### Component Interactions

```
Request
  ↓
[Auth Middleware] ← Verifies JWT token → req.userId, req.userRole
  ↓
[Route Handler] ← Validates input with Zod schemas
  ↓
[Controller] ← Calls service methods
  ↓
[Service] ← Performs business logic + DB queries
  ↓
[Prisma Client] ← PostgreSQL queries
  ↓
[Response] or [AppError Thrown]
  ↓
[Error Handler Middleware] ← Catches and formats errors
  ↓
JSON Response sent to client
```

---

## Data Flow

### Example: Creating a BOM (Bill of Materials)

#### 1. **Request Phase**
```
POST /api/boms
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "productId": "prod-123",
  "components": [
    { "componentProductId": "comp-456", "quantity": 5 }
  ],
  "operations": [
    { "operationName": "Assembly", "timeMinutes": 30 }
  ]
}
```

#### 2. **Validation Phase**
```typescript
// bom.routes.ts
const validation = CreateBOMSchema.safeParse(req.body);
// Validates against schema from bom.types.ts
// Returns: { success: true, data: {...} } or { success: false, error: ZodError }
```

#### 3. **Controller Phase**
```typescript
// bom.controller.ts - createBOM()
if (!validation.success) {
  // formatZodError converts ZodError to readable array
  return res.status(400).json({ 
    errors: formatZodError(validation.error) 
  });
}
// Calls service with validated data
const bom = await bomService.createBOM(validation.data, req.userId!);
```

#### 4. **Service Phase**
```typescript
// bom.service.ts - createBOM()
// 1. Verify product exists
const product = await prisma.product.findUnique({...});
if (!product) throw Errors.ProductNotFound;

// 2. Create BOM with nested relations
const bom = await prisma.bOM.create({
  data: {
    productId,
    status: "ACTIVE",
    createdBy: userId,
    components: { create: [...] },
    operations: { create: [...] }
  },
  include: { components: {...}, operations: true }
});

return bom; // Fully populated response
```

#### 5. **Database Phase**
```sql
-- Prisma executes (simplified):
INSERT INTO "BOM" (productId, status, createdBy, ...)
VALUES ('prod-123', 'ACTIVE', 'user-id', ...);

INSERT INTO "BOMComponent" (bomId, componentProductId, quantity)
VALUES (bom_id, 'comp-456', 5);

INSERT INTO "BOMOperation" (bomId, operationName, timeMinutes)
VALUES (bom_id, 'Assembly', 30);

SELECT ... FROM BOM WHERE id = bom_id ...
```

#### 6. **Response Phase**
```json
{
  "id": "bom-789",
  "productId": "prod-123",
  "status": "ACTIVE",
  "createdBy": "user-id",
  "createdAt": "2026-01-24T10:30:45.123Z",
  "components": [
    {
      "id": "comp-rel-1",
      "bomId": "bom-789",
      "componentProductId": "comp-456",
      "quantity": 5,
      "componentProduct": { "id": "comp-456", "name": "...", ... }
    }
  ],
  "operations": [
    {
      "id": "op-1",
      "bomId": "bom-789",
      "operationName": "Assembly",
      "timeMinutes": 30
    }
  ]
}
```

---

## Validation Pipeline

### Zod Schema-Based Validation

All input validation uses **Zod**, a TypeScript-first schema validation library. Schemas are defined in `src/types/*.ts` files.

### Example: BOM Validation

```typescript
// src/types/bom.types.ts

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

// TypeScript type inference from schema
export type CreateBOM = z.infer<typeof CreateBOMSchema>;
```

### Validation in Controllers

```typescript
// src/controllers/bom.controller.ts

async createBOM(req: Request, res: Response) {
  // Step 1: Validate input
  const validation = CreateBOMSchema.safeParse(req.body);

  // Step 2: If validation fails, format errors and return 400
  if (!validation.success) {
    return res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ errors: formatZodError(validation.error) });
  }

  // Step 3: Validation passed, proceed to service
  // validation.data is now type-safe: CreateBOM
  const bom = await bomService.createBOM(validation.data, req.userId!);
  res.status(HTTP_STATUS.CREATED).json(bom);
}
```

### Error Formatting Utility

```typescript
// src/utils/format-zod-error.ts

export function formatZodError(error: ZodError) {
  return error.issues.map(e => ({
    path: e.path.join("."),        // "components[0].quantity"
    message: e.message              // "Quantity must be greater than 0"
  }));
}
```

### Example Validation Error Response

```bash
$ curl -X POST http://localhost:3000/api/boms \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "",
    "components": [{ "componentProductId": "c1", "quantity": -5 }]
  }'

HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "errors": [
    {
      "path": "productId",
      "message": "Product ID required"
    },
    {
      "path": "components[0].quantity",
      "message": "Quantity must be greater than 0"
    }
  ]
}
```

### Validation Checklist

✅ **Type Safety**: Zod ensures type correctness at runtime  
✅ **Custom Messages**: Each rule can have a custom error message  
✅ **Nested Validation**: Arrays and nested objects fully validated  
✅ **Coercion**: Automatic type conversion when possible  
✅ **Default Values**: `optional().default([])` for sensible defaults  
✅ **Early Exit**: `safeParse()` doesn't throw, safe for web handlers  

---

## Error Handling Pipeline

### Error Architecture

```
┌────────────────────────────────────────┐
│    Any Error Thrown in Handler         │
└────────────────────────────────────────┘
                    ↓
        ┌─────────────────────────┐
        │  Middleware catches:    │
        │  - Sync errors          │
        │  - Async errors (await) │
        │  - Validation errors    │
        └─────────────────────────┘
                    ↓
    ┌─────────────────────────────────┐
    │ Is it AppError instance?        │
    └─────────────────────────────────┘
            Yes ↓        ↓ No
            ┌───────────────────┐
            │ Use custom status  │ → Generic 500
            │ & error code       │
            └───────────────────┘
                    ↓
        ┌─────────────────────────┐
        │  Format JSON response   │
        │  with status code       │
        └─────────────────────────┘
                    ↓
        ┌─────────────────────────┐
        │   Send to client        │
        └─────────────────────────┘
```

### AppError Custom Class

```typescript
// src/errors/app-error.ts

export class AppError extends Error {
  constructor(
    public message: string,           // User-facing error message
    public statusCode: number,        // HTTP status code
    public errorCode: ErrorCode,      // Machine-readable error code
    public isOperational = true       // Operational vs programming errors
  ) {
    super(message);
  }
}
```

### Error Codes Enumeration

```typescript
// src/errors/error-codes.ts

export enum ErrorCode {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  UNAUTHORIZED = "UNAUTHORIZED",
  CONFLICT = "CONFLICT",
  INTERNAL_ERROR = "INTERNAL_ERROR"
}
```

### Predefined Error Instances

```typescript
// src/errors/common-errors.ts (example)

export const Errors = {
  ProductNotFound: new AppError(
    "Product not found",
    HTTP_STATUS.NOT_FOUND,
    ErrorCode.NOT_FOUND
  ),

  InvalidToken: new AppError(
    "Invalid or expired token",
    HTTP_STATUS.UNAUTHORIZED,
    ErrorCode.UNAUTHORIZED
  ),

  DuplicateProduct: new AppError(
    "A product with this code already exists",
    HTTP_STATUS.CONFLICT,
    ErrorCode.CONFLICT
  ),

  InsufficientPermissions: new AppError(
    "You do not have permission to perform this action",
    HTTP_STATUS.FORBIDDEN,
    ErrorCode.UNAUTHORIZED
  ),
};
```

### Error Handler Middleware

```typescript
// src/middleware/error-handler.middleware.ts

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Check if it's a known AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      code: err.errorCode
    });
  }

  // Unknown error → generic 500
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error"
  });
}
```

### Error Throwing in Services

```typescript
// src/services/bom.service.ts

async createBOM(data: CreateBOM, userId: string) {
  // Verify product exists
  const product = await prisma.product.findUnique({
    where: { id: data.productId },
  });

  // Throw predefined error if not found
  if (!product) {
    throw Errors.ProductNotFound;  // 404 + NOT_FOUND code
  }

  // Continue with creation...
}
```

### Error Response Examples

#### Missing Product
```json
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "message": "Product not found",
  "code": "NOT_FOUND"
}
```

#### Insufficient Permissions
```json
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "message": "You do not have permission to perform this action",
  "code": "UNAUTHORIZED"
}
```

#### Duplicate Conflict
```json
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "message": "A product with this code already exists",
  "code": "CONFLICT"
}
```

#### Validation Error (from Zod)
```json
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "errors": [
    {
      "path": "productId",
      "message": "Product ID required"
    }
  ]
}
```

#### Unknown Error
```json
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "message": "Internal Server Error"
}
```

### Error Handling Best Practices

✅ **Specific Error Types**: Use AppError for known conditions  
✅ **Meaningful Messages**: User-facing messages in production  
✅ **Machine Codes**: errorCode for programmatic handling  
✅ **HTTP Standards**: Correct status codes (400, 401, 403, 404, 409, 500)  
✅ **Operational Flag**: Distinguish operational vs programming errors  
✅ **No Stack Traces**: Don't expose implementation details to clients  
✅ **Async Safety**: Middleware catches all async errors  

---

## Health Check Endpoints

See [HEALTH_ENDPOINTS.md](HEALTH_ENDPOINTS.md) for detailed documentation.

### Quick Reference

| Endpoint | Purpose | Status |
|----------|---------|--------|
| `GET /health` | Basic server check | 200 OK |
| `GET /health/live` | Liveness probe | 200 OK + uptime |
| `GET /health/ready` | Readiness probe (DB check) | 200 OK / 503 |
| `GET /health/status` | Detailed health status | 200 OK / 503 |
| `GET /health/db` | Database connectivity | 200 OK / 503 |
| `GET /health/env` | Environment variables | 200 OK / 400 |

### Testing Health Endpoints

```bash
# Simple server check
curl http://localhost:3000/health

# Database connectivity
curl http://localhost:3000/health/db

# Full diagnostics
curl http://localhost:3000/health/status | jq
```

---

## API Endpoints

### Authentication Routes

```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login with credentials
POST   /api/auth/logout        - Logout user
GET    /api/auth/profile       - Get current user profile
```

### BOM (Bill of Materials) Routes

```
POST   /api/boms               - Create BOM
GET    /api/boms               - List all BOMs
GET    /api/boms/:id           - Get specific BOM
GET    /api/boms/:id/components- Get BOM components
GET    /api/boms/:id/operations- Get BOM operations
PUT    /api/boms/:id           - Update BOM
DELETE /api/boms/:id           - Delete BOM
```

### ECO (Engineering Change Order) Routes

```
POST   /api/ecos               - Create ECO
GET    /api/ecos               - List all ECOs
GET    /api/ecos/:id           - Get specific ECO
PUT    /api/ecos/:id           - Update ECO
DELETE /api/ecos/:id           - Delete ECO
POST   /api/ecos/:id/approve   - Approve ECO
POST   /api/ecos/:id/reject    - Reject ECO
```

### Product Routes

```
POST   /api/products           - Create product
GET    /api/products           - List products
GET    /api/products/:id       - Get product details
PUT    /api/products/:id       - Update product
DELETE /api/products/:id       - Delete product
```

### Report Routes

```
GET    /api/reports/eco-summary         - ECO report
GET    /api/reports/product-compliance  - Product compliance
GET    /api/reports/bom-analysis        - BOM analysis
```

### Stage Routes

```
GET    /api/stages             - List all stages
POST   /api/stages             - Create stage
PUT    /api/stages/:id         - Update stage
DELETE /api/stages/:id         - Delete stage
```

### Approval Rule Routes

```
GET    /api/approval-rules     - List rules
POST   /api/approval-rules     - Create rule
PUT    /api/approval-rules/:id - Update rule
DELETE /api/approval-rules/:id - Delete rule
```

### Audit Routes

```
GET    /api/audits             - List audit logs
GET    /api/audits/:id         - Get specific audit
```

---

## Development

### Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload

# Building
npm run build           # Compile TypeScript to JavaScript
npm run start           # Run compiled JavaScript

# Testing
npm test                # Run all tests with coverage
npm run test:watch      # Run tests in watch mode
npm run test:unit       # Run unit tests only
npm run test:integration# Run integration tests only

# Database
npm run prisma:generate # Generate Prisma Client
npm run prisma:migrate  # Create and apply migrations
npm run prisma:studio   # Open Prisma Studio UI
npm run prisma:seed     # Run database seeding

# Code Quality
npm run typecheck       # Check TypeScript types without emitting
```

### Adding a New Feature

1. **Define Zod Schema** in `src/types/feature.types.ts`
2. **Create Service** in `src/services/feature.service.ts` with business logic
3. **Create Controller** in `src/controllers/feature.controller.ts` for request handling
4. **Define Routes** in `src/routes/feature.routes.ts`
5. **Mount Routes** in `src/app/app.ts` at appropriate path
6. **Test** using `npm test`

### Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development|production

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/odoo_adani

# Authentication
JWT_SECRET=your-secret-key-for-jwt-signing

# Optional
MONGODB_URI=... # For future MERN setup
```

### Database Migrations

```bash
# Create migration from schema changes
npm run prisma:migrate

# View database with UI
npm run prisma:studio

# Seed with initial data
npm run prisma:seed
```

### TypeScript Configuration

- **Target**: ES2020
- **Module**: ESNext (with `.js` extensions for imports)
- **Strict Mode**: Enabled
- **Type Checking**: Full type checking enabled

---

## Stack Overview

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js 18+ | JavaScript execution |
| **Language** | TypeScript 5.9+ | Type-safe development |
| **Framework** | Express 5+ | HTTP server & routing |
| **Database** | PostgreSQL 14+ | Relational data storage |
| **ORM** | Prisma 5.22+ | Type-safe database access |
| **Validation** | Zod 4.3+ | Schema validation |
| **Authentication** | JWT (jsonwebtoken) | Token-based auth |
| **Password Hashing** | bcrypt 6+ | Secure password storage |
| **Testing** | Jest 29+ | Unit & integration tests |
| **Dev Server** | tsx | Fast TypeScript execution |

---

## Contributing

When contributing, ensure:
- All TypeScript types pass strict checking
- Validation schemas defined in `src/types/`
- Services handle errors with AppError instances
- Controllers format responses consistently
- All tests pass: `npm test`

---

## License

Part of Adani Hackathon 2026
