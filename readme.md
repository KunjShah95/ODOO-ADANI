# EcoFlow: Engineering Change Order Management System

<div align="center">

![Version](https://img.shields.io/badge/version-0.2.0-blue.svg)
![License](https://img.shields.io/badge/license-Private-red.svg)
![Node](https://img.shields.io/badge/node-20.x-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)

**A comprehensive Engineering Change Order (ECO) Management System for manufacturing operations**

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Getting Started](#getting-started) • [Challenges](#challenges-faced)

</div>

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Our Approach & Solution](#our-approach--solution)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Challenges Faced](#challenges-faced)
- [Lessons Learned](#lessons-learned)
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

### Challenges in Traditional ECO Management:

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

### Development Tools

- **tsx**: TypeScript execution for development
- **Supertest**: API testing
- **ts-jest**: TypeScript testing
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS compatibility

---

## ✨ Key Features

### 1. **User Management & Authentication**
- Secure JWT-based authentication
- Role-based access control (ENGINEER, APPROVER, ADMIN, OPERATIONS)
- Password hashing with bcrypt
- Token refresh mechanism
- Session management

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

### 4. **Engineering Change Order (ECO) Workflow**
- Initiate ECOs for product or BOM changes
- Multi-stage approval process
- Configurable approval rules
- Stage-based workflow (NEW → APPROVAL_1 → APPROVAL_2 → DONE)
- Approve/Reject capabilities
- Change tracking and comparison
- Approval history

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
- stage: NEW | APPROVAL_1 | APPROVAL_2 | DONE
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

# Create .env file
cat > .env << EOF
DATABASE_URL="postgresql://user:password@localhost:5432/odoo_adani"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=5000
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
NEXT_PUBLIC_API_URL=http://localhost:5000/api
EOF

# Start development server
npm run dev
```

4. **Access the Application**
```
Frontend: http://localhost:3000
Backend API: http://localhost:5000
Health Check: http://localhost:5000/health
API Docs: http://localhost:5000/api
```

### Testing

**Backend Tests**
```bash
cd backend
npm run test                 # Run all tests with coverage
npm run test:watch          # Watch mode
npm run test:unit           # Unit tests only
npm run test:integration    # Integration tests only
```

**Type Checking**
```bash
npm run typecheck           # TypeScript validation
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
PATCH  /api/ecos/:id/approve         # Approve ECO
PATCH  /api/ecos/:id/reject          # Reject ECO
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

**Challenge**: Designing a flexible approval system that could handle:
- Multiple approval stages
- Dynamic role-based approvals
- Approval history tracking
- State transitions

**Solution**: 
- Implemented state machine pattern for ECO stages
- Created separate `ECOApproval` table for approval history
- Used enum types for stage validation
- Added middleware for role-based approval authorization

```typescript
enum ECOStage {
  NEW
  APPROVAL_1
  APPROVAL_2
  DONE
}
```

### 2. **Data Versioning & Historical Tracking**

**Challenge**: Maintaining historical versions while keeping current data accessible

**Solution**:
- Implemented separate version tables (ProductVersion)
- Used `currentVersion` pointer on main entities
- Created archive status for soft deletes
- Ensured audit trail captures all changes

### 3. **Complex Relational Data with Prisma**

**Challenge**: 
- Self-referencing BOM components
- Cascading deletes and updates
- Complex joins for reporting

**Solution**:
- Careful schema design with proper foreign keys
- Used Prisma's relation features effectively
- Implemented `onDelete: Cascade` where appropriate
- Created indexed fields for query optimization

```prisma
@@index([productId, status])
@@unique([productId, versionNumber])
```

### 4. **Authentication & Authorization**

**Challenge**: Implementing secure, scalable auth with role-based access

**Solution**:
- JWT tokens with refresh mechanism
- Bcrypt for password hashing
- Role-based middleware
- Token expiration and renewal strategy

### 5. **Type Safety Across Stack**

**Challenge**: Ensuring type consistency between frontend, backend, and database

**Solution**:
- TypeScript on both frontend and backend
- Prisma generated types
- Zod for runtime validation
- Shared type definitions where possible

### 6. **Real-Time Database Connectivity**

**Challenge**: Managing database connections and handling connection failures

**Solution**:
- Implemented health check endpoints
- Database connection pooling with Prisma
- Graceful error handling
- Connection retry logic

### 7. **Testing Complex Workflows**

**Challenge**: Testing multi-step approval processes and state transitions

**Solution**:
- Jest for unit and integration tests
- Supertest for API endpoint testing
- Test database with seeded data
- Mocked authentication for testing

### 8. **Performance Optimization**

**Challenge**: Efficient queries for reports and nested data

**Solution**:
- Database indexing on frequently queried fields
- Pagination for list endpoints
- Selective field loading with Prisma `select`
- Query optimization with `include` vs `select`

---

## 📚 Lessons Learned

### Technical Insights

1. **Prisma is Powerful but Opinionated**
   - Great for type safety and migrations
   - Requires understanding of relation modes
   - Query optimization needs attention

2. **State Machines for Workflows**
   - Explicit state enums prevent invalid transitions
   - Easier to reason about business logic
   - Simplifies validation

3. **Audit Trails Are Critical**
   - Design from the beginning, not as afterthought
   - JSON fields useful for flexible change tracking
   - Consider storage costs for high-volume systems

4. **API Design Matters**
   - RESTful conventions improve DX
   - Consistent error responses
   - Versioning strategy important

### Process Insights

1. **Schema Design is Critical**
   - Spend time upfront on database design
   - Consider future extensibility
   - Document relationships clearly

2. **Type Safety Saves Time**
   - Catch errors at compile time
   - Better IDE support
   - Reduces runtime bugs

3. **Testing Investment Pays Off**
   - Confidence in refactoring
   - Documents expected behavior
   - Catches regressions early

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

- [ ] **Advanced Analytics**
  - Machine learning for approval predictions
  - Cost impact analysis
  - Trend analysis

- [ ] **Collaboration Features**
  - Comments on ECOs
  - @mentions
  - Activity feeds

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
```
