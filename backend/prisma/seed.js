/**
 * Idempotent Production Seed for Fresh MySQL Deployments (Hostinger)
 * Run: npm run db:seed
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Running production seed...');

  const org = await prisma.organization.upsert({
    where: { code: 'TECH_CORP' },
    update: {},
    create: {
      name: 'Tech Corp',
      code: 'TECH_CORP',
      industry: 'Technology',
      size: '51-200',
      status: 'active',
      contact: { email: 'admin@techcorp.com', phone: '+92-300-0000000' },
      address: { country: 'Pakistan', city: 'Lahore' },
    },
  });

  await prisma.subscription.upsert({
    where: { organizationId: org.id },
    update: {},
    create: {
      organizationId: org.id,
      plan: 'enterprise',
      billingCycle: 'monthly',
      pricePKR: 45000,
      maxEmployees: 500,
      status: 'active',
    },
  });

  const branch = await prisma.branch.upsert({
    where: { code: 'TECH_HQ' },
    update: {},
    create: {
      name: 'Head Office',
      code: 'TECH_HQ',
      organizationId: org.id,
      headBranch: true,
      status: 'active',
    },
  });

  const dept = await prisma.department.upsert({
    where: { code: 'TECH_GEN' },
    update: {},
    create: {
      name: 'Engineering',
      code: 'TECH_GEN',
      organizationId: org.id,
      branchId: branch.id,
      status: 'active',
    },
  });

  await prisma.shift.upsert({
    where: { code: 'REG_09_18' },
    update: {},
    create: {
      name: 'Regular Day Shift',
      code: 'REG_09_18',
      organizationId: org.id,
      startTime: '09:00',
      endTime: '18:00',
      workingHours: 9,
      gracePeriod: 15,
      isDefault: true,
      status: 'active',
    },
  });

  const defaultPasswordHash = await bcrypt.hash('Muhammad123@', 10);

  const users = [
    { email: 'super_admin@hrms.com', name: 'Super Admin', role: 'super_admin', orgId: null },
    { email: 'sales@hrevia.com', name: 'HREVIA Sales Representative', role: 'sales_agent', orgId: null },
    { email: 'company_admin@hrms.com', name: 'Tech Corp Admin', role: 'company_admin', orgId: org.id },
    { email: 'hr_manager@hrms.com', name: 'HR Manager', role: 'hr_manager', orgId: org.id },
    { email: 'dept_manager@hrms.com', name: 'Department Manager', role: 'dept_manager', orgId: org.id },
    { email: 'payroll_finance@hrms.com', name: 'Payroll Finance', role: 'payroll_finance', orgId: org.id },
    { email: 'ceo_analytics@hrms.com', name: 'CEO Analytics', role: 'ceo_analytics', orgId: org.id },
    { email: 'employee@hrms.com', name: 'Demo Employee', role: 'employee', orgId: org.id },
  ];

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { password: defaultPasswordHash, isActive: true },
      create: {
        email: u.email,
        name: u.name,
        password: defaultPasswordHash,
        role: u.role,
        organizationId: u.orgId,
        departmentId: u.orgId ? dept.id : null,
        isActive: true,
      },
    });

    if (u.role === 'employee') {
      await prisma.employee.upsert({
        where: { email: u.email },
        update: {},
        create: {
          employeeId: 'EMP-001',
          firstName: 'Demo',
          lastName: 'Employee',
          email: u.email,
          phone: '+92-300-1111111',
          gender: 'other',
          dateOfBirth: new Date('1996-01-01'),
          joiningDate: new Date(),
          employmentType: 'full_time',
          organizationId: org.id,
          branchId: branch.id,
          departmentId: dept.id,
          userId: user.id,
          status: 'active',
        },
      });
    }
  }

  console.log('✅ Production seed complete (all dashboard role accounts updated)');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
