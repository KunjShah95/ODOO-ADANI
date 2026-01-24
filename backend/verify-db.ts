import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyDatabase() {
  try {
    console.log('🔍 Verifying Database...\n');

    // Check all tables exist via schema introspection
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;
    
    console.log('📊 Database Tables:');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (tables as any[]).forEach(t => console.log('   ✓', t.table_name));

    // Count records
    const userCount = await prisma.user.count();
    const productCount = await prisma.product.count();
    const bomCount = await prisma.bom.count();
    const ecoCount = await prisma.eco.count();
    const attachmentCount = await prisma.productAttachment.count();
    const stageCount = await prisma.stageConfig.count();
    const ruleCount = await prisma.approvalRule.count();
    const auditCount = await prisma.auditLog.count();

    console.log('\n📈 Record Counts:');
    console.log(`   ✅ Users: ${userCount}`);
    console.log(`   ✅ Products: ${productCount}`);
    console.log(`   ✅ BOMs: ${bomCount}`);
    console.log(`   ✅ ECOs: ${ecoCount}`);
    console.log(`   ✅ Product Attachments: ${attachmentCount}`);
    console.log(`   ✅ Stage Configurations: ${stageCount}`);
    console.log(`   ✅ Approval Rules: ${ruleCount}`);
    console.log(`   ✅ Audit Logs: ${auditCount}`);

    // Verify relationships
    const products = await prisma.product.findMany({
      include: { versions: true, attachments: true, boms: true }
    });
    
    console.log('\n🔗 Relationship Verification:');
    console.log(`   ✓ Products with versions: ${products.filter(p => p.versions.length > 0).length}`);
    console.log(`   ✓ Products with BOMs: ${products.filter(p => p.boms.length > 0).length}`);
    console.log(`   ✓ Products with attachments: ${products.filter(p => p.attachments.length > 0).length}`);

    const boms = await prisma.bom.findMany({
      include: { components: true, operations: true }
    });
    
    console.log(`   ✓ BOMs with components: ${boms.filter(b => b.components.length > 0).length}`);
    console.log(`   ✓ BOMs with operations: ${boms.filter(b => b.operations.length > 0).length}`);

    const ecos = await prisma.eco.findMany({
      include: { approvals: true }
    });
    
    console.log(`   ✓ ECOs with approvals: ${ecos.filter(e => e.approvals.length > 0).length}`);

    // Show sample user data
    const allUsers = await prisma.user.findMany();
    console.log('\n👥 Users in Database:');
    allUsers.forEach(u => {
      console.log(`   ✓ ${u.email} (${u.role})`);
    });

    // Show sample products
    const allProducts = await prisma.product.findMany();
    console.log('\n📦 Products in Database:');
    allProducts.forEach(p => {
      console.log(`   ✓ ${p.name} (Status: ${p.status})`);
    });

    // Show eco details
    const allEcos = await prisma.eco.findMany({ include: { product: true } });
    console.log('\n📝 ECOs in Database:');
    allEcos.forEach(e => {
      console.log(`   ✓ ${e.title} (Stage: ${e.currentStage}, Type: ${e.ecoType})`);
    });

    console.log('\n✨ Database verification completed successfully!\n');
  } catch (error) {
    console.error('❌ Error verifying database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyDatabase();
