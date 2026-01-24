import { PrismaClient, UserRole, ECOStage } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data (in development only)
  if (process.env.NODE_ENV !== 'production') {
    console.log('🗑️  Clearing existing data...');
    await prisma.auditLog.deleteMany({});
    await prisma.eCOApproval.deleteMany({});
    await prisma.eCO.deleteMany({});
    await prisma.approvalRule.deleteMany({});
    await prisma.stageConfig.deleteMany({});
    await prisma.bOMOperation.deleteMany({});
    await prisma.bOMComponent.deleteMany({});
    await prisma.bOM.deleteMany({});
    await prisma.productVersion.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.user.deleteMany({});
  }

  // ============================================================================
  // SEED DEFAULT USERS
  // ============================================================================

  console.log('👤 Creating default users...');

  const hashedPasswordEngineer = await bcrypt.hash('engineer123', 12);
  const engineer = await prisma.user.create({
    data: {
      email: 'engineer@ecoflow.local',
      name: 'Alice Engineer',
      passwordHash: hashedPasswordEngineer,
      role: UserRole.ENGINEER,
    },
  });

  const hashedPasswordApprover = await bcrypt.hash('approver123', 12);
  const approver = await prisma.user.create({
    data: {
      email: 'approver@ecoflow.local',
      name: 'Bob Approver',
      passwordHash: hashedPasswordApprover,
      role: UserRole.APPROVER,
    },
  });

  const hashedPasswordAdmin = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@ecoflow.local',
      name: 'Charlie Admin',
      passwordHash: hashedPasswordAdmin,
      role: UserRole.ADMIN,
    },
  });

  const hashedPasswordOps = await bcrypt.hash('ops123', 12);
  const operations = await prisma.user.create({
    data: {
      email: 'operations@ecoflow.local',
      name: 'Diana Operations',
      passwordHash: hashedPasswordOps,
      role: UserRole.OPERATIONS,
    },
  });

  console.log('✅ Users created:');
  console.log(`   - ${engineer.email} (ENGINEER)`);
  console.log(`   - ${approver.email} (APPROVER)`);
  console.log(`   - ${admin.email} (ADMIN)`);
  console.log(`   - ${operations.email} (OPERATIONS)`);

  // ============================================================================
  // SEED STAGE CONFIGURATION
  // ============================================================================

  console.log('\n📋 Creating stage configuration...');

  const stages = [
    {
      stageName: 'NEW',
      sequence: 1,
      approvalRequired: false,
      approverRole: null,
    },
    {
      stageName: 'APPROVAL_1',
      sequence: 2,
      approvalRequired: true,
      approverRole: UserRole.APPROVER,
    },
    {
      stageName: 'APPROVAL_2',
      sequence: 3,
      approvalRequired: true,
      approverRole: UserRole.APPROVER,
    },
    {
      stageName: 'DONE',
      sequence: 4,
      approvalRequired: false,
      approverRole: null,
    },
  ];

  for (const stage of stages) {
    await prisma.stageConfig.create({
      data: stage,
    });
  }

  console.log('✅ Stage configuration created');

  // ============================================================================
  // SEED APPROVAL RULES
  // ============================================================================

  console.log('\n📋 Creating approval rules...');

  const approvalRules = [
    {
      ecoType: 'PRODUCT' as const,
      stage: ECOStage.APPROVAL_1,
      mandatoryApprovers: 1,
    },
    {
      ecoType: 'PRODUCT' as const,
      stage: ECOStage.APPROVAL_2,
      mandatoryApprovers: 1,
    },
    {
      ecoType: 'BOM' as const,
      stage: ECOStage.APPROVAL_1,
      mandatoryApprovers: 1,
    },
    {
      ecoType: 'BOM' as const,
      stage: ECOStage.APPROVAL_2,
      mandatoryApprovers: 1,
    },
  ];

  for (const rule of approvalRules) {
    await prisma.approvalRule.create({
      data: rule,
    });
  }

  console.log('✅ Approval rules created');

  // ============================================================================
  // SEED SAMPLE PRODUCTS
  // ============================================================================

  console.log('\n📦 Creating sample products...');

  const product1 = await prisma.product.create({
    data: {
      name: 'Advanced Solar Panel Model X1',
      status: 'ACTIVE',
      createdBy: engineer.id,
      versions: {
        create: [
          {
            versionNumber: 1,
            salePrice: 299.99,
            costPrice: 150.0,
            status: 'ACTIVE',
          },
        ],
      },
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'EcoFlow Delta Pro Battery',
      status: 'ACTIVE',
      createdBy: engineer.id,
      versions: {
        create: [
          {
            versionNumber: 1,
            salePrice: 3599.0,
            costPrice: 1800.0,
            status: 'ACTIVE',
          },
        ],
      },
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: 'Wireless Charge Pad',
      status: 'ACTIVE',
      createdBy: engineer.id,
      versions: {
        create: [
          {
            versionNumber: 1,
            salePrice: 79.99,
            costPrice: 40.0,
            status: 'ACTIVE',
          },
        ],
      },
    },
  });

  console.log('✅ Sample products created:');
  console.log(`   - ${product1.name}`);
  console.log(`   - ${product2.name}`);
  console.log(`   - ${product3.name}`);

  // ============================================================================
  // SEED SAMPLE BOMs
  // ============================================================================

  console.log('\n🔧 Creating sample BOMs...');

  // @ts-ignore
  const _bom1 = await prisma.bOM.create({
    data: {
      productId: product1.id,
      bomVersion: 1,
      status: 'ACTIVE',
      createdBy: engineer.id,
      components: {
        create: [
          {
            componentProductId: product3.id,
            quantity: 2,
          },
        ],
      },
      operations: {
        create: [
          {
            operationName: 'Assembly',
            timeMinutes: 30,
          },
          {
            operationName: 'Testing',
            timeMinutes: 15,
          },
        ],
      },
    },
  });

  // @ts-ignore
  const _bom2 = await prisma.bOM.create({
    data: {
      productId: product2.id,
      bomVersion: 1,
      status: 'ACTIVE',
      createdBy: engineer.id,
      operations: {
        create: [
          {
            operationName: 'Inspection',
            timeMinutes: 20,
          },
        ],
      },
    },
  });

  console.log('✅ Sample BOMs created:');
  console.log(`   - BOM for ${product1.name}`);
  console.log(`   - BOM for ${product2.name}`);

  // ============================================================================
  // SEED SAMPLE ECO (Draft)
  // ============================================================================

  console.log('\n📝 Creating sample ECO...');

  const eco1 = await prisma.eCO.create({
    data: {
      title: 'Update Solar Panel pricing for Q2 2026',
      description:
        'Adjust sale price due to new supplier agreement and cost optimization',
      ecoType: 'PRODUCT',
      productId: product1.id,
      currentStage: ECOStage.NEW,
      versionUpdate: true,
      changesData: {
        salePrice: 329.99,
        costPrice: 140.0,
        reason: 'Supplier price reduction + volume discount',
      },
      createdBy: engineer.id,
    },
  });

  console.log('✅ Sample ECO created:');
  console.log(`   - ${eco1.title} (Stage: ${eco1.currentStage})`);

  // ============================================================================
  // COMPLETION
  // ============================================================================

  console.log('\n✨ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   - Users: 4 (Engineer, Approver, Admin, Operations)`);
  console.log(`   - Products: 3`);
  console.log(`   - BOMs: 2`);
  console.log(`   - Stage Configs: 4`);
  console.log(`   - Approval Rules: 4`);
  console.log(`   - Sample ECO: 1`);
  console.log('\n🔑 Default Credentials:');
  console.log('   Engineer: engineer@ecoflow.local / engineer123');
  console.log('   Approver: approver@ecoflow.local / approver123');
  console.log('   Admin: admin@ecoflow.local / admin123');
  console.log('   Operations: operations@ecoflow.local / ops123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
