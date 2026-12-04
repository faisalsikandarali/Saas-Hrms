/**
 * One-time ETL Script: MongoDB Atlas -> MySQL (Prisma)
 * Preserves original 24-char ObjectIds as primary keys so JWTs and references remain valid.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const toId = (val) => {
  if (!val) return null;
  if (typeof val === 'string') return val.trim() || null;
  if (val._id) return val._id.toString();
  if (typeof val.toString === 'function') {
    const s = val.toString();
    return s === '[object Object]' ? null : s;
  }
  return null;
};

const toDate = (val, fallback = null) => {
  if (!val) return fallback;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d;
};

async function migrateCollection(db, collName, label, handler) {
  let docs = [];
  try {
    docs = await db.collection(collName).find({}).toArray();
  } catch (err) {
    console.log(`⚠️  [${label}] Collection '${collName}' skipped: ${err.message}`);
    return { total: 0, ok: 0, failed: 0, skipped: 0 };
  }

  let ok = 0;
  let failed = 0;
  let skipped = 0;
  for (const doc of docs) {
    try {
      const res = await handler(doc);
      if (res === false) {
        skipped++;
      } else {
        ok++;
      }
    } catch (err) {
      failed++;
      console.warn(
        `   ❌ [${label}] doc ${toId(doc._id)} failed: ${err.message.replace(/\s+/g, ' ').slice(0, 260)}`
      );
    }
  }
  console.log(
    `✅ [${label}] ${ok}/${docs.length} migrated${skipped ? `, ${skipped} skipped` : ''}${failed ? `, ${failed} failed` : ''}`
  );
  return { total: docs.length, ok, failed, skipped };
}

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in backend/.env');
    process.exit(1);
  }
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in backend/.env');
    process.exit(1);
  }

  console.log('🔌 Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  console.log('✅ MongoDB connected:', db.databaseName);

  console.log('🔌 Connecting to MySQL via Prisma...');
  await prisma.$connect();
  console.log('✅ MySQL connected');

  const validIds = {
    org: new Set(),
    branch: new Set(),
    dept: new Set(),
    desig: new Set(),
    team: new Set(),
    shift: new Set(),
    user: new Set(),
    emp: new Set(),
  };
  const firstBranchByOrg = new Map();
  const firstDeptByOrg = new Map();

  const fk = (set, val) => {
    const id = toId(val);
    return id && set.has(id) ? id : null;
  };

  // 1. Organizations
  await migrateCollection(db, 'organizations', 'Organization', async (d) => {
    const id = toId(d._id);
    const contact = d.contact || {
      email: d.email || undefined,
      phone: d.phone || undefined,
      website: d.website || undefined,
    };
    await prisma.organization.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || 'Unnamed Organization',
        code: d.code || `ORG_${id.slice(-6)}`,
        legalName: d.legalName || null,
        logo: d.logo || null,
        industry: d.industry || null,
        size: d.size || null,
        description: d.description || null,
        contact,
        address: d.address || null,
        socialMedia: d.socialMedia || null,
        status: d.status || 'active',
        settings: d.settings || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.org.add(id);
  });

  // 2. Subscriptions
  await migrateCollection(db, 'subscriptions', 'Subscription', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    await prisma.subscription.upsert({
      where: { organizationId },
      update: {},
      create: {
        id,
        organizationId,
        plan: d.plan || 'growth',
        billingCycle: d.billingCycle || 'monthly',
        pricePKR: Number(d.pricePKR ?? d.amount ?? 18000),
        maxEmployees: Number(d.maxEmployees ?? d.maxSeats ?? 200),
        features: d.features || null,
        status: d.status || 'active',
        trialEndsAt: toDate(d.trialEndsAt),
        currentPeriodStart: toDate(d.currentPeriodStart || d.startDate, new Date()),
        currentPeriodEnd: toDate(d.currentPeriodEnd || d.endDate),
        autoRenew: d.autoRenew ?? true,
        invoices: d.invoices || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
  });

  // 3. Branches
  await migrateCollection(db, 'branches', 'Branch', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    await prisma.branch.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || 'Main Branch',
        code: d.code || `BR_${id.slice(-6)}`,
        organizationId,
        contact: d.contact || null,
        address: d.address || null,
        location: d.location || null,
        status: d.status || 'active',
        headBranch: Boolean(d.headBranch ?? d.isHeadOffice),
        branchManagerId: toId(d.branchManager),
        employeeCount: Number(d.employeeCount ?? 0),
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.branch.add(id);
    if (!firstBranchByOrg.has(organizationId)) firstBranchByOrg.set(organizationId, id);
  });

  // 4. Departments
  await migrateCollection(db, 'departments', 'Department', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    const branchId = fk(validIds.branch, d.branch) || firstBranchByOrg.get(organizationId);
    if (!branchId) return false;
    await prisma.department.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || 'General',
        code: d.code || `DEPT_${id.slice(-6)}`,
        organizationId,
        branchId,
        description: d.description || null,
        headOfDepartmentId: toId(d.headOfDepartment),
        contact: d.contact || null,
        location: d.location || null,
        budget: d.budget || null,
        employeeCount: Number(d.employeeCount ?? 0),
        status: d.status || 'active',
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.dept.add(id);
    if (!firstDeptByOrg.has(organizationId)) firstDeptByOrg.set(organizationId, id);
  });

  // 5. Designations
  await migrateCollection(db, 'designations', 'Designation', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    await prisma.designation.upsert({
      where: { id },
      update: {},
      create: {
        id,
        title: d.title || d.name || 'Staff',
        code: d.code || `DESIG_${id.slice(-6)}`,
        organizationId,
        departmentId: fk(validIds.dept, d.department),
        level: Number(d.level ?? 1),
        description: d.description || null,
        responsibilities: d.responsibilities || null,
        requirements: d.requirements || null,
        salaryRange: d.salaryRange || null,
        status: d.status || 'active',
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.desig.add(id);
  });

  // 6. Teams
  await migrateCollection(db, 'teams', 'Team', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    const branchId = fk(validIds.branch, d.branch) || firstBranchByOrg.get(organizationId);
    const departmentId = fk(validIds.dept, d.department) || firstDeptByOrg.get(organizationId);
    if (!branchId || !departmentId) return false;
    await prisma.team.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || 'Team',
        code: d.code || `TEAM_${id.slice(-6)}`,
        organizationId,
        departmentId,
        branchId,
        description: d.description || null,
        teamLeaderId: toId(d.teamLeader),
        memberIds: Array.isArray(d.members) ? d.members.map(toId).filter(Boolean) : [],
        status: d.status || 'active',
        goals: d.goals || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.team.add(id);
  });

  // 7. Shifts
  await migrateCollection(db, 'shifts', 'Shift', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    await prisma.shift.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || 'Regular Shift',
        code: d.code || `SHF_${id.slice(-6)}`,
        description: d.description || null,
        organizationId,
        startTime: d.startTime || '09:00',
        endTime: d.endTime || '17:00',
        gracePeriod: Number(d.gracePeriod ?? 15),
        breakDuration: Number(d.breakDuration ?? 60),
        breakStart: d.breakStart || null,
        breakEnd: d.breakEnd || null,
        workingHours: Number(d.workingHours ?? 9),
        overtimeRules: d.overtimeRules || null,
        flexibleHours: d.flexibleHours || null,
        shiftType: d.shiftType || 'regular',
        workingDays: d.workingDays || null,
        rotation: d.rotation || null,
        assignedEmployees: Array.isArray(d.assignedEmployees)
          ? d.assignedEmployees.map(toId).filter(Boolean)
          : [],
        assignedTeams: Array.isArray(d.assignedTeams) ? d.assignedTeams.map(toId).filter(Boolean) : [],
        assignedDepartments: Array.isArray(d.assignedDepartments)
          ? d.assignedDepartments.map(toId).filter(Boolean)
          : [],
        attendanceRules: d.attendanceRules || null,
        holidayOverride: d.holidayOverride || 'regular',
        location: d.location || null,
        branchId: fk(validIds.branch, d.branch),
        isDefault: Boolean(d.isDefault),
        status: d.status || 'active',
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.shift.add(id);
  });

  // 8. Users (before Employee, since Employee.userId references User.id)
  await migrateCollection(db, 'users', 'User', async (d) => {
    const id = toId(d._id);
    const name =
      d.name ||
      d.fullName ||
      `${d.firstName || ''} ${d.lastName || ''}`.trim() ||
      (d.email ? d.email.split('@')[0] : 'User');
    await prisma.user.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name,
        email: d.email || `user+${id.slice(-6)}@example.com`,
        password: d.password || '$2a$10$invalidhashplaceholder0000000000000000000000000000',
        phone: d.phone || '',
        avatar: d.avatar || null,
        role: d.role || 'employee',
        organizationId: fk(validIds.org, d.organization),
        departmentId: fk(validIds.dept, d.department),
        isActive: d.isActive ?? true,
        lastLogin: toDate(d.lastLogin),
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.user.add(id);
  });

  // 9. Employees
  const pendingManagers = [];
  await migrateCollection(db, 'employees', 'Employee', async (d) => {
    const id = toId(d._id);
    const organizationId = fk(validIds.org, d.organization);
    if (!organizationId) return false;
    const branchId = fk(validIds.branch, d.branch) || firstBranchByOrg.get(organizationId);
    const departmentId = fk(validIds.dept, d.department) || firstDeptByOrg.get(organizationId);
    if (!branchId || !departmentId) return false;

    if (d.reportingManager) {
      pendingManagers.push({ id, mgrId: toId(d.reportingManager) });
    }

    await prisma.employee.upsert({
      where: { id },
      update: {},
      create: {
        id,
        employeeId: d.employeeId || `EMP_${id.slice(-6)}`,
        firstName: d.firstName || 'Employee',
        lastName: d.lastName || '',
        profilePhoto: d.profilePhoto || null,
        gender: d.gender || 'other',
        dateOfBirth: toDate(d.dateOfBirth, new Date('1995-01-01')),
        email: d.email || `emp+${id.slice(-6)}@example.com`,
        phone: d.phone || '',
        address: d.address || d.currentAddress || null,
        emergencyContact: d.emergencyContact || null,
        organizationId,
        branchId,
        departmentId,
        teamId: fk(validIds.team, d.team),
        designationId: fk(validIds.desig, d.designation),
        joiningDate: toDate(d.joiningDate, new Date()),
        employmentType: d.employmentType || 'full_time',
        employmentStatus: d.employmentStatus || d.status || 'active',
        probationPeriod: d.probationPeriod || null,
        salary: d.salary || null,
        workSchedule: d.workSchedule || null,
        skills: d.skills || null,
        certifications: d.certifications || null,
        qualifications: d.qualifications || null,
        experience: d.experience || null,
        documents: d.documents || null,
        userId: fk(validIds.user, d.user),
        notes: d.notes || null,
        performanceReviews: d.performanceReviews || null,
        leaveBalance: d.leaveBalance || null,
        attendanceSummary: d.attendanceSummary || null,
        status: d.status || 'active',
        biometricData: d.biometricData || null,
        enrollmentToken: d.enrollmentToken || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
    validIds.emp.add(id);
  });

  for (const { id, mgrId } of pendingManagers) {
    if (validIds.emp.has(mgrId)) {
      await prisma.employee
        .update({ where: { id }, data: { reportingManagerId: mgrId } })
        .catch(() => {});
    }
  }

  // 10. FaceProfiles
  await migrateCollection(db, 'faceprofiles', 'FaceProfile', async (d) => {
    const id = toId(d._id);
    const employeeObjId = fk(validIds.emp, d.employee || d.employeeObjId);
    const organizationId = fk(validIds.org, d.organization);
    if (!employeeObjId || !organizationId) return false;
    await prisma.faceProfile.upsert({
      where: { id },
      update: {},
      create: {
        id,
        organizationId,
        employeeObjId,
        employeeId: d.employeeId || id.slice(-6),
        fullName: d.fullName || 'Employee',
        departmentName: d.departmentName || 'General',
        photoUrl: d.photoUrl || null,
        faceEncodings: d.faceEncodings || d.descriptors || [],
        templateVector: d.templateVector || d.averageDescriptor || [],
        sampleCount: Number(d.sampleCount ?? d.samplesCount ?? 1),
        threshold: Number(d.threshold ?? 0.45),
        qualityScore: Number(d.qualityScore ?? 95),
        isActive: d.isActive ?? true,
        lastRecognizedAt: toDate(d.lastRecognizedAt || d.lastVerifiedAt),
        enrolledAt: toDate(d.enrolledAt, new Date()),
      },
    });
  });

  // 11. Attendances
  await migrateCollection(db, 'attendances', 'Attendance', async (d) => {
    const id = toId(d._id);
    const employeeId = fk(validIds.emp, d.employee);
    const organizationId = fk(validIds.org, d.organization);
    if (!employeeId || !organizationId) return false;
    await prisma.attendance.upsert({
      where: { id },
      update: {},
      create: {
        id,
        employeeId,
        organizationId,
        date: toDate(d.date, new Date()),
        shiftId: fk(validIds.shift, d.shift),
        checkIn: d.checkIn || null,
        checkOut: d.checkOut || null,
        breaks: d.breaks || null,
        workingHours: d.workingHours || null,
        lateArrival: d.lateArrival || null,
        earlyDeparture: d.earlyDeparture || null,
        overtime: d.overtime || null,
        status: d.status || 'present',
        corrections: d.corrections || null,
        notes: d.notes || null,
        supervisorNotes: d.supervisorNotes || null,
        branchId: fk(validIds.branch, d.branch),
        departmentId: fk(validIds.dept, d.department),
        teamId: fk(validIds.team, d.team),
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
  });

  // 12. Notifications
  await migrateCollection(db, 'notifications', 'Notification', async (d) => {
    const id = toId(d._id);
    const recipientId = fk(validIds.user, d.recipient || d.user);
    if (!recipientId) return false;
    await prisma.notification.upsert({
      where: { id },
      update: {},
      create: {
        id,
        recipientId,
        title: d.title || 'Notification',
        message: d.message || '',
        type: d.type || 'info',
        module: d.module || 'system',
        referenceId: toId(d.referenceId),
        isRead: Boolean(d.isRead),
        priority: d.priority || 'medium',
        actionRequired: Boolean(d.actionRequired),
        actionUrl: d.actionUrl || null,
        expiresAt: toDate(d.expiresAt),
        metadata: d.metadata || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
  });

  // 13. DemoRequests
  await migrateCollection(db, 'demorequests', 'DemoRequest', async (d) => {
    const id = toId(d._id);
    await prisma.demoRequest.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: d.name || d.contactName || 'Demo User',
        email: d.email || `demo+${id.slice(-6)}@example.com`,
        company: d.company || d.companyName || 'Demo Company',
        phone: d.phone || '',
        employeeCount: String(d.employeeCount || d.companySize || '1-50'),
        selectedModules: d.selectedModules || null,
        preferredDate: toDate(d.preferredDate),
        preferredTime: d.preferredTime || null,
        notes: d.notes || null,
        status: d.status || 'new',
        plan: d.plan || 'growth',
        tenantCreatedId: fk(validIds.org, d.tenantCreated),
        adminUserCreatedId: fk(validIds.user, d.adminUserCreated),
        internalNotes: d.internalNotes || null,
        createdAt: toDate(d.createdAt, new Date()),
      },
    });
  });

  console.log('\n🎉 MongoDB -> MySQL ETL Migration Completed!');
  await mongoose.disconnect();
  await prisma.$disconnect();
}

run().catch(async (err) => {
  console.error('💥 ETL Fatal Error:', err);
  await mongoose.disconnect().catch(() => {});
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
