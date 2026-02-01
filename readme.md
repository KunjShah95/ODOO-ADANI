# EcoFlow: Engineering Change Order Management System

<div align="center">

![Version](https://img.shields.io/badge/version-0.3.0-blue.svg)
![License](https://img.shields.io/badge/license-Private-red.svg)
![Node](https://img.shields.io/badge/node-20.x-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)

**A comprehensive Engineering Change Order (ECO) Management System for manufacturing operations**

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Getting Started](#getting-started) • [Security](#security-improvements) • [Recent Updates](#recent-updates)

</div>

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Our Approach & Solution](#our-approach--solution)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Security Improvements](#security-improvements)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Challenges Faced](#challenges-faced)
- [Recent Updates](#recent-updates)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)

---

## 🎯 Project Overview

**ODOO-ADANI** is a full-stack Engineering Change Order (ECO) management system designed for manufacturing operations. It provides a structured workflow for managing product changes, Bill of Materials (BOM) modifications, multi-stage approvals, and comprehensive audit trails.

### Business Context

In manufacturing environments, especially at scale (like Adani Group operations), managing engineering changes is critical. Any modification to products or BOMs requires:

- **Structured approval workflows** to prevent unauthorized changes
- **Version control** for products and BOMs
- **Audit trails** for compliance and traceability
- **Role-based access control** for security
- **Real-time reporting** for decision-making

---

## 🔍 Problem Statement

### Challenges in Traditional ECO Management

1. **Manual Paper-Based Processes**
   - Slow approval cycles
   - Lost documentation
   - No audit trail
   - Human errors in tracking changes

2. **Lack of Version Control**
   - Difficulty tracking product evolution
   - No historical data on changes
   - Cannot rollback changes easily

3. **Unstructured Approvals**
   - Unclear approval hierarchy
   - No accountability
   - Bottlenecks in approval process

4. **Data Inconsistency**
   - Multiple sources of truth
   - Synchronization issues between teams
   - No real-time visibility

5. **Compliance & Audit Issues**
   - Cannot prove who made changes
   - Missing change history
   - Regulatory compliance risks

---

## 💡 Our Approach & Solution

### Design Philosophy

We adopted a **microservice-oriented architecture** with clear separation between frontend and backend, following these principles:

1. **API-First Design**: RESTful API with clear contracts
2. **Database-Driven Validation**: Leveraging PostgreSQL constraints
3. **Type Safety**: End-to-end TypeScript implementation
4. **Modular Architecture**: Separation of concerns (Routes → Controllers → Services → DB)
5. **Security by Default**: JWT authentication, role-based authorization
6. **Audit Everything**: Comprehensive logging of all changes

### Solution Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                        │
│  Next.js 14 + React + TypeScript + Tailwind CSS             │
│  - Authentication UI                                         │
│  - Product & BOM Management                                  │
│  - ECO Workflow Interface                                    │
│  - Reporting Dashboards                                      │
│  - Toast Notifications                                       │
│  - Offline Support                                           │
│  - Data Caching                                              │
└──────────────────────┬──────────────────────────────────────┘
                       │ REST API (JSON)
┌──────────────────────▼──────────────────────────────────────┐
│                        BACKEND LAYER                         │
│  Express.js + TypeScript                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Routes    │→ │ Controllers  │→ │   Services   │       │
│  └─────────────┘  └──────────────┘  └──────┬───────┘       │
│                                             │                │
│  ┌──────────────────────────────────────────▼──────────┐   │
│  │            Middleware Layer                          │   │
│  │  - Authentication (JWT)                              │   │
│  │  - Authorization (Role-based)                        │   │
│  │  - Error Handling                                    │   │
│  │  - Request Validation (Zod)                          │   │
│  │  - Rate Limiting                                     │   │
│  │  - Security Headers (Helmet)                         │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ Prisma ORM
┌──────────────────────▼──────────────────────────────────────┐
│                      DATABASE LAYER                          │
│  PostgreSQL                                                  │
│  - Users & Authentication                                    │
│  - Products & Versions                                       │
│  - BOMs & Components                                         │
│  - ECOs & Approvals                                          │
│  - Audit Logs                                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 20.x | Runtime environment |
| **TypeScript** | 5.9.3 | Type safety and better DX |
| **Express.js** | 5.2.1 | Web framework |
| **Prisma** | 7.3.0 | ORM and database toolkit |
| **PostgreSQL** | Latest | Relational database |
| **JWT** | 9.0.2 | Authentication |
| **Bcrypt** | 6.0.0 | Password hashing |
| **Zod** | 4.3.6 | Runtime validation |
| **Helmet** | 8.0.0 | Security headers |
| **Express Rate Limit** | 7.4.0 | Rate limiting |
| **Jest** | 29.7.0 | Testing framework |
| **CORS** | 2.8.6 | Cross-origin resource sharing |

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.2.3 | React framework |
| **React** | 18.2.0 | UI library |
| **TypeScript** | 5.4.5 | Type safety |
| **Tailwind CSS** | 3.4.3 | Utility-first CSS |
| **Framer Motion** | 11.1.7 | Animations |
| **Lucide React** | 0.378.0 | Icon library |
| **clsx** | 2.1.1 | Conditional classnames |

---

## ✨ Key Features

### 1. **User Management & Authentication**

- Secure JWT-based authentication with refresh tokens
- Role-based access control (ENGINEER, APPROVER, ADMIN, OPERATIONS)
- Password hashing with bcrypt
- Token refresh mechanism
- Session management
- Password strength validation

### 2. **Product Management**

- Create and manage products
- Version control for product changes
- Track current and historical versions
- Product lifecycle management (ACTIVE/ARCHIVED)
- Sale price and cost price tracking

### 3. **Bill of Materials (BOM) Management**

- Create and manage BOMs
- Multi-level BOM support
- Component relationships
- Operation sequences
- BOM versioning
- Cost calculations
- Transaction-safe updates

### 4. **Engineering Change Order (ECO) Workflow**

- Initiate ECOs for product or BOM changes
- Multi-stage approval process
- Configurable approval rules
- Stage-based workflow (NEW → APPROVAL_1 → DONE)
- Approve/Reject capabilities
- Change tracking and comparison
- Approval history
- Self-approval prevention

### 5. **Audit & Compliance**

- Comprehensive audit trail
- Track all CREATE, UPDATE, APPROVE, REJECT actions
- User attribution for all changes
- Timestamp tracking
- Export audit reports
- Entity-specific history

### 6. **Reporting & Analytics**

- ECO history reports
- Product version tracking
- BOM change reports
- Archived items overview
- Active matrix view
- ECO stage distribution

### 7. **Health Monitoring**

- Server health checks
- Database connectivity monitoring
- Liveness probes
- Readiness probes
- Detailed status endpoints

---

## 🔒 Security Improvements

### Recent Security Enhancements

All critical and high-priority security issues have been addressed:

| Issue | Severity | Status | Fix |
|-------|----------|--------|-----|
| Hardcoded JWT Secret | Critical | ✅ Fixed | Removed fallback, require JWT_SECRET |
| Password Strength | High | ✅ Fixed | Regex validation (8+ chars, uppercase, lowercase, number, special) |
| Rate Limiting | High | ✅ Fixed | 10 attempts/15 min on auth endpoints |
| Security Headers | High | ✅ Fixed | Helmet middleware added |
| Role Authorization | High | ✅ Fixed | authorizeRole middleware on critical endpoints |
| Self-Approval | High | ✅ Fixed | Prevent ECO creators from approving |
| Input Validation | Medium | ✅ Fixed | Enhanced Zod schemas with max lengths |
| Request Timeout | Medium | ✅ Fixed | 30-second timeout with AbortController |
| SSR Safety | Medium | ✅ Fixed | Protected localStorage access |

### Security Best Practices Implemented

```typescript
// 1. JWT Secret Validation
if (!env.jwtSecret) {
    throw new Error("JWT_SECRET environment variable is not configured");
}

// 2. Password Strength Validation
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// 3. Rate Limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 attempts
});

// 4. Role Authorization
router.patch("/:id/approve", authorizeRole("APPROVER", "ADMIN"), ...);

// 5. Security Headers
app.use(helmet());
```

---

## 🗄️ Database Schema

### Core Entities

#### Users

```prisma
- id: CUID
- email: Unique
- name: Optional
- passwordHash: Encrypted
- role: ENGINEER | APPROVER | ADMIN | OPERATIONS
- Relationships: ECOs, Products, BOMs, Approvals, AuditLogs
```

#### Products

```prisma
- id: CUID
- name: Unique
- currentVersion: Integer
- status: ACTIVE | ARCHIVED
- Relationships: Versions, BOMs, ECOs
```

#### BOMs (Bill of Materials)

```prisma
- id: CUID
- productId: Foreign Key
- bomVersion: Integer
- status: ACTIVE | ARCHIVED
- Relationships: Components, Operations
```

#### ECOs (Engineering Change Orders)

```prisma
- id: CUID
- type: PRODUCT | BOM
- stage: NEW | APPROVAL_1 | DONE
- Relationships: Product, Approvals, Changes
```

#### Audit Logs

```prisma
- id: CUID
- entityType: PRODUCT | BOM | ECO | USER
- action: CREATE | UPDATE | APPROVE | ACTIVATE | ARCHIVE | REJECT
- changedBy: User
- timestamp: DateTime
- changes: JSON
```

---

## 🚀 Getting Started

### Prerequisites

```bash
- Node.js 20.x or higher
- PostgreSQL 14.x or higher
- npm or yarn package manager
- Git
```

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/KunjShah95/ODOO-ADANI.git
cd ODOO-ADANI
```

2. **Setup Backend**

```bash
cd backend
npm install

# Create .env file (IMPORTANT: Use strong JWT_SECRET)
cat > .env << EOF
DATABASE_URL="postgresql://user:password@localhost:5432/odoo_adani"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
EOF

# Run Prisma migrations
npm run prisma:generate
npm run prisma:migrate

# Seed the database (optional)
npm run prisma:seed

# Start development server
npm run dev
```

3. **Setup Frontend**

```bash
cd frontend
npm install

# Create .env.local file
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001
EOF

# Start development server
npm run dev
```

4. **Access the Application**

```
Frontend: http://localhost:3000
Backend API: http://localhost:3001
Health Check: http://localhost:3001/health
```

### Testing

**Backend Tests**

```bash
cd backend
npm run test                 # Run all tests with coverage
npm run test:watch          # Watch mode
npm run test:unit           # Unit tests only
npm run test:integration    # Integration tests only
npm run typecheck           # TypeScript validation
```

**Build Verification**

```bash
cd frontend
npm run build               # Production build
```

---

## 📡 API Documentation

### Authentication Endpoints

```http
POST   /api/auth/login       # User login
POST   /api/auth/refresh     # Refresh JWT token
POST   /api/auth/logout      # Logout user
GET    /api/auth/me          # Get current user
```

### Product Endpoints

```http
POST   /api/products         # Create product
GET    /api/products         # List all products
GET    /api/products/active  # Get active products
GET    /api/products/:id     # Get product by ID
GET    /api/products/:id/versions  # Get product versions
PATCH  /api/products/:id     # Update product
DELETE /api/products/:id     # Delete product
```

### BOM Endpoints

```http
POST   /api/boms                      # Create BOM
GET    /api/boms                      # List all BOMs
GET    /api/boms/:id                  # Get BOM by ID
GET    /api/boms/product/:productId   # Get BOMs by product
PATCH  /api/boms/:id                  # Update BOM
DELETE /api/boms/:id                  # Delete BOM
GET    /api/boms/:id/components       # Get BOM components
GET    /api/boms/:id/operations       # Get BOM operations
```

### ECO Endpoints

```http
POST   /api/ecos                     # Create ECO
GET    /api/ecos                     # List all ECOs
GET    /api/ecos/:id                 # Get ECO by ID
PATCH  /api/ecos/:id                 # Update ECO
PATCH  /api/ecos/:id/submit          # Submit ECO for approval
PATCH  /api/ecos/:id/approve         # Approve ECO (APPROVER/ADMIN only)
PATCH  /api/ecos/:id/reject          # Reject ECO (APPROVER/ADMIN only)
GET    /api/ecos/:id/changes         # Get ECO changes
GET    /api/ecos/:id/approval-history # Get approval history
GET    /api/ecos/product/:productId  # Get ECOs by product
GET    /api/ecos/by-stage/:stage     # Get ECOs by stage
```

### Audit Endpoints

```http
GET    /api/audits                   # List audit logs
GET    /api/audits/entity/:type/:id  # Get entity history
GET    /api/audits/export            # Export audit logs
```

### Report Endpoints

```http
GET    /api/reports/eco-history      # ECO history report
GET    /api/reports/product-versions # Product versions report
GET    /api/reports/bom-changes      # BOM changes report
GET    /api/reports/archived         # Archived items report
GET    /api/reports/active-matrix    # Active matrix report
GET    /api/reports/eco-by-stage     # ECO stage distribution
```

### Health Check Endpoints

```http
GET    /health                       # Basic health check
GET    /health/live                  # Liveness probe
GET    /health/ready                 # Readiness probe
GET    /health/status                # Detailed status
```

---

## 🎯 Challenges Faced

### 1. **Multi-Stage Approval Workflow Complexity**

**Challenge**: Designing a flexible approval system

**Solution**: State machine pattern with enum stages

### 2. **Data Versioning & Historical Tracking**

**Challenge**: Maintaining historical versions

**Solution**: Separate version tables, archive status, audit trail

### 3. **Complex Relational Data with Prisma**

**Challenge**: Self-referencing components, cascading deletes

**Solution**: Proper schema design, indexed fields, cascade rules

### 4. **Authentication & Authorization**

**Challenge**: Secure, scalable auth with role-based access

**Solution**: JWT tokens, bcrypt, role middleware, token refresh

### 5. **Type Safety Across Stack**

**Challenge**: Type consistency between frontend, backend, database

**Solution**: TypeScript, Prisma types, Zod validation

### 6. **Security Vulnerabilities**

**Challenge**: Hardcoded secrets, missing validations

**Solution**: Environment validation, password strength, rate limiting

---

## 📦 Recent Updates

### Version 0.3.0 - Security & Quality Improvements

#### Backend Improvements

- ✅ **JWT Security**: Removed hardcoded fallback secrets, require JWT_SECRET
- ✅ **Password Validation**: Added comprehensive password strength regex
- ✅ **Rate Limiting**: Added express-rate-limit for auth endpoints (10 attempts/15 min)
- ✅ **Security Headers**: Added helmet middleware for security headers
- ✅ **Role Authorization**: Added authorizeRole middleware for approval endpoints
- ✅ **Self-Approval Prevention**: Prevent ECO creators from approving/rejecting
- ✅ **Transaction Safety**: Wrapped BOM updates in Prisma transactions
- ✅ **TypeScript Errors**: Fixed all TypeScript compilation errors
- ✅ **Input Validation**: Enhanced Zod schemas with max lengths and constraints

#### Frontend Improvements

- ✅ **Toast Notifications**: Added comprehensive toast notification system
- ✅ **Offline Support**: Added offline/online detection context
- ✅ **Data Caching**: Implemented data caching for offline support
- ✅ **SSR Safety**: Protected localStorage access for server-side rendering
- ✅ **Request Timeout**: Added 30-second timeout with AbortController
- ✅ **Error Handling**: Enhanced error states and loading states
- ✅ **Data Utilities**: Added data transformation and utility functions
- ✅ **Empty States**: Added comprehensive empty state components
- ✅ **Confirmation Dialogs**: Added delete/archive confirmation dialogs

#### Files Modified

**Backend (25+ files)**
- `src/middleware/auth.middleware.ts`
- `src/config/envconfig.ts`
- `src/services/auth.service.ts`
- `src/services/product.service.ts`
- `src/services/bom.service.ts`
- `src/services/eco.service.ts`
- `src/controllers/auth.controller.ts`
- `src/controllers/product.controller.ts`
- `src/routes/eco.routes.ts`
- `src/app/app.ts`
- `src/types/*.ts` (all type files)
- `src/db/prisma.ts`

**Frontend (10+ files)**
- `context/AppDataContext.tsx` (major enhancement)
- `context/ToastContext.tsx` (new)
- `context/OfflineContext.tsx` (new)
- `context/data-utils.ts` (new)
- `context/index.ts` (new)
- `app/layout.tsx`
- `components/products-page.tsx`
- `components/eco-list.tsx`
- `components/settings-page.tsx`

#### Build Status

```
Backend TypeScript: ✅ PASSED (0 errors)
Frontend Build: ✅ PASSED
```

---

## 🔮 Future Enhancements

### Planned Features

- [ ] **Real-time Notifications**
  - WebSocket integration
  - Email notifications for approvals
  - Dashboard alerts

- [ ] **Advanced Reporting**
  - Custom report builder
  - Export to Excel/PDF
  - Scheduled reports

- [ ] **File Attachments**
  - Upload technical drawings
  - Attach specifications
  - Version control for documents

- [ ] **Batch Operations**
  - Bulk ECO creation
  - Mass approvals
  - Batch imports

- [ ] **Integration APIs**
  - ERP system integration
  - CAD system connectors
  - PLM integration

- [ ] **Mobile App**
  - React Native mobile client
  - Offline capability
  - Push notifications

- [ ] **Redis Token Storage**
  - Persistent token revocation
  - Distributed session management

- [ ] **CSRF Protection**
  - Cross-site request forgery prevention

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Code Standards

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Follow existing code style
- Use meaningful commit messages
- Run `npm run typecheck` before committing

---

## 📄 License

This project is private and proprietary.

---

## 👥 Team

**Developer**: Kunj Shah (@KunjShah95)

---

## 📞 Support

For issues and questions:

- Create an issue on GitHub
- Contact: [Your email/contact]

---

## 🙏 Acknowledgments

- Odoo ERP for inspiration
- Adani Group for business requirements
- Open source community for amazing tools

---

<div align="center">

**Built with ❤️ for efficient manufacturing operations**

[⬆ Back to Top](#odoo-adani-engineering-change-order-management-system)

</div>
