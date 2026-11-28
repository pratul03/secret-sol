import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';

const connectionString =
  process.env['DATABASE_URL'] || 'postgresql://pratulmakar@localhost:5432/bizcore_dev';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting BizCore Flagship Database Seed...');

  // 1. Company
  console.log('1. Creating Flagship Company...');
  const company = await prisma.company.upsert({
    where: { slug: 'acme-corp' },
    update: {},
    create: {
      name: 'Acme Technologies Pvt Ltd',
      slug: 'acme-corp',
      email: 'contact@acmecorp.in',
      phone: '+91 22 2490 8000',
      address: 'One BKC, G-Block, Bandra Kurla Complex',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'IN',
      pincode: '400051',
      gstin: '27AABCU9603R1ZM',
      pan: 'AABCU9603R',
      cin: 'U72900MH2026PTC123456',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      fiscalYearStart: 4,
    },
  });

  // 2. Branch
  console.log('2. Creating Primary HQ Branch...');
  const branch = await prisma.branch.upsert({
    where: { companyId_code: { companyId: company.id, code: 'HQ-MUM' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Mumbai HQ',
      code: 'HQ-MUM',
      city: 'Mumbai',
      state: 'Maharashtra',
      isHQ: true,
    },
  });

  // 3. Roles
  console.log('3. Seeding Roles & Permissions...');
  const superAdminRole = await prisma.role.upsert({
    where: { companyId_name: { companyId: company.id, name: 'SUPER_ADMIN' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'SUPER_ADMIN',
      description: 'Super Administrator with full platform access',
      isSystem: true,
    },
  });

  // 4. Admin User
  console.log('4. Creating Default Admin User...');
  const hashedPassword = await bcrypt.hash('Password@123', 10);
  const adminUser = await prisma.user.upsert({
    where: { companyId_email: { companyId: company.id, email: 'admin@bizcore.io' } },
    update: { passwordHash: hashedPassword },
    create: {
      companyId: company.id,
      email: 'admin@bizcore.io',
      firstName: 'Pratul',
      lastName: 'Makar',
      passwordHash: hashedPassword,
      phone: '+91 9876543210',
      isActive: true,
      isEmailVerified: true,
      userRoles: {
        create: {
          companyId: company.id,
          roleId: superAdminRole.id,
        },
      },
    },
  });

  // 5. Chart of Accounts
  console.log('5. Seeding Standard Chart of Accounts...');
  const defaultAccounts = [
    { code: '1010', name: 'Cash on Hand', type: 'ASSET' },
    { code: '1020', name: 'Bank Accounts', type: 'ASSET' },
    { code: '1030', name: 'Accounts Receivable (Debtors)', type: 'ASSET' },
    { code: '1040', name: 'Inventory Asset', type: 'ASSET' },
    { code: '2010', name: 'Accounts Payable (Creditors)', type: 'LIABILITY' },
    { code: '2020', name: 'GST Output Tax Payable', type: 'LIABILITY' },
    { code: '2025', name: 'GST Input Tax Credit', type: 'ASSET' },
    { code: '2030', name: 'PF & ESI Payable', type: 'LIABILITY' },
    { code: '3010', name: "Owner's Equity / Share Capital", type: 'EQUITY' },
    { code: '3020', name: 'Retained Earnings', type: 'EQUITY' },
    { code: '4010', name: 'Sales Revenue', type: 'REVENUE' },
    { code: '4020', name: 'Other Income', type: 'REVENUE' },
    { code: '5010', name: 'Cost of Goods Sold (COGS)', type: 'EXPENSE' },
    { code: '5020', name: 'Salaries & Wages Expense', type: 'EXPENSE' },
    { code: '5030', name: 'Rent Expense', type: 'EXPENSE' },
    { code: '5040', name: 'Office Supplies & Utilities', type: 'EXPENSE' },
  ];

  for (const acc of defaultAccounts) {
    await prisma.account.upsert({
      where: { companyId_code: { companyId: company.id, code: acc.code } },
      update: {},
      create: {
        companyId: company.id,
        code: acc.code,
        name: acc.name,
        type: acc.type,
        currency: 'INR',
      },
    });
  }

  // 6. Departments & Designations
  console.log('6. Seeding Departments & Designations...');
  const engDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'ENG' } },
    update: {},
    create: { companyId: company.id, name: 'Engineering', code: 'ENG' },
  });

  const financeDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'FIN' } },
    update: {},
    create: { companyId: company.id, name: 'Finance & Accounts', code: 'FIN' },
  });

  const prodDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'PROD' } },
    update: {},
    create: { companyId: company.id, name: 'Product & Design', code: 'PROD' },
  });

  const salesDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'SALES' } },
    update: {},
    create: { companyId: company.id, name: 'Sales & BD', code: 'SALES' },
  });

  const hrDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'HR' } },
    update: {},
    create: { companyId: company.id, name: 'Human Resources', code: 'HR' },
  });

  const ceoDesig = await prisma.designation.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Chief Executive Officer' } },
    update: {},
    create: { companyId: company.id, name: 'Chief Executive Officer', level: 10 },
  });

  const accountantDesig = await prisma.designation.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Senior Accountant' } },
    update: {},
    create: { companyId: company.id, name: 'Senior Accountant', level: 3 },
  });

  const engDesig = await prisma.designation.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Senior Backend Engineer' } },
    update: {},
    create: { companyId: company.id, name: 'Senior Backend Engineer', level: 4 },
  });

  const salesDesig = await prisma.designation.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Enterprise Account Executive' } },
    update: {},
    create: { companyId: company.id, name: 'Enterprise Account Executive', level: 3 },
  });

  // 7. Shifts & Holidays
  console.log('7. Seeding Work Shifts & Holidays...');
  await prisma.workShift.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Regular General Shift' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Regular General Shift',
      startTime: '09:30',
      endTime: '18:30',
      graceMinutes: 15,
      halfDayMinutes: 240,
      isDefault: true,
    },
  });

  const holidays2026 = [
    { name: 'Republic Day', date: new Date('2026-01-26'), year: 2026 },
    { name: 'Independence Day', date: new Date('2026-08-15'), year: 2026 },
    { name: 'Mahatma Gandhi Jayanti', date: new Date('2026-10-02'), year: 2026 },
    { name: 'Diwali', date: new Date('2026-11-08'), year: 2026 },
  ];

  for (const h of holidays2026) {
    await prisma.holiday.upsert({
      where: { companyId_date: { companyId: company.id, date: h.date } },
      update: {},
      create: { companyId: company.id, name: h.name, date: h.date, year: h.year },
    });
  }

  // 8. Leave Types
  console.log('8. Seeding Leave Policies...');
  const leaveTypes = [
    { name: 'Casual Leave', code: 'CL', daysPerYear: 12 },
    { name: 'Sick Leave', code: 'SL', daysPerYear: 12 },
    { name: 'Earned Leave', code: 'EL', daysPerYear: 18 },
  ];

  for (const lt of leaveTypes) {
    await prisma.leaveType.upsert({
      where: { companyId_code: { companyId: company.id, code: lt.code } },
      update: {},
      create: { companyId: company.id, name: lt.name, code: lt.code, daysPerYear: lt.daysPerYear },
    });
  }

  // 9. Taxes, UOM & Categories
  console.log('9. Seeding Taxes & Inventory Masters...');
  const gst18 = await prisma.taxRate.upsert({
    where: { companyId_code: { companyId: company.id, code: 'GST_18' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'GST 18%',
      code: 'GST_18',
      cgstRate: 0.09,
      sgstRate: 0.09,
      igstRate: 0.18,
      isDefault: true,
    },
  });

  const uomPcs = await prisma.unitOfMeasurement.upsert({
    where: { companyId_symbol: { companyId: company.id, symbol: 'PCS' } },
    update: {},
    create: { companyId: company.id, name: 'Pieces', symbol: 'PCS', isDefault: true },
  });

  const hardwareCat = await prisma.productCategory.upsert({
    where: { companyId_code: { companyId: company.id, code: 'HW' } },
    update: {},
    create: { companyId: company.id, name: 'Hardware & Devices', code: 'HW' },
  });

  // 10. Warehouse
  console.log('10. Seeding Warehouse & Locations...');
  await prisma.warehouse.upsert({
    where: { companyId_code: { companyId: company.id, code: 'WH-MUM-01' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Mumbai Central Warehouse',
      code: 'WH-MUM-01',
      city: 'Mumbai',
      state: 'Maharashtra',
      isDefault: true,
    },
  });

  // 11. Products
  console.log('11. Seeding Products...');
  await prisma.product.upsert({
    where: { companyId_sku: { companyId: company.id, sku: 'BIO-SCAN-01' } },
    update: {},
    create: {
      companyId: company.id,
      sku: 'BIO-SCAN-01',
      name: 'Biometric Face & Fingerprint Scanner',
      hsnCode: '8471',
      uomId: uomPcs.id,
      categoryId: hardwareCat.id,
      taxRateId: gst18.id,
      costPrice: 6500,
      sellingPrice: 12500,
      reorderLevel: 10,
      reorderQuantity: 25,
      isStocked: true,
    },
  });

  // 12. Parties (Customer & Vendor)
  console.log('12. Seeding Customers and Vendors...');
  await prisma.party.upsert({
    where: { companyId_code: { companyId: company.id, code: 'CUST-0001' } },
    update: {},
    create: {
      companyId: company.id,
      code: 'CUST-0001',
      name: 'Reliance Retail Limited',
      isCustomer: true,
      email: 'procurement@relianceretail.com',
      phone: '+91 22 3555 3555',
      gstin: '27AAACR5055K1ZX',
      pan: 'AAACR5055K',
      creditLimit: 500000,
      creditPeriodDays: 30,
      addresses: {
        create: {
          companyId: company.id,
          addressType: 'BILLING',
          addressLine1: 'Reliance Corporate Park, Thane-Belapur Road',
          city: 'Navi Mumbai',
          state: 'Maharashtra',
          stateCode: '27',
          pincode: '400701',
          isDefault: true,
        },
      },
    },
  });

  await prisma.party.upsert({
    where: { companyId_code: { companyId: company.id, code: 'VEND-0001' } },
    update: {},
    create: {
      companyId: company.id,
      code: 'VEND-0001',
      name: 'Dell Technologies India Pvt Ltd',
      isVendor: true,
      email: 'orders@dell.co.in',
      gstin: '29AAACD1111Q1ZP',
      pan: 'AAACD1111Q',
    },
  });

  // 13. CRM Lead & Deal
  console.log('13. Seeding CRM Leads & Deals...');
  await prisma.lead.upsert({
    where: { companyId_leadNumber: { companyId: company.id, leadNumber: 'LEAD-2026-0001' } },
    update: {},
    create: {
      companyId: company.id,
      leadNumber: 'LEAD-2026-0001',
      firstName: 'Vikram',
      lastName: 'Singhania',
      email: 'vikram@tata-enterprise.com',
      phone: '+91 99201 12345',
      companyName: 'Tata Communications Enterprise',
      status: 'CONTACTED',
      source: 'WEBSITE',
      score: 85,
    },
  });

  // 14. HRMS Leadership & Functional Squads
  console.log('14. Seeding Leadership & Functional Squads...');
  const ceoEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0000' } },
    update: {},
    create: {
      companyId: company.id,
      userId: adminUser.id,
      employeeCode: 'EMP-0000',
      firstName: 'Aditya',
      lastName: 'Roy',
      email: 'aditya.roy@bizcore.io',
      phone: '+91 98111 00000',
      gender: 'MALE',
      bloodGroup: 'O+',
      maritalStatus: 'MARRIED',
      joiningDate: new Date('2023-01-01'),
      departmentId: engDept.id,
      designationId: ceoDesig.id,
      status: 'ACTIVE',
      workMode: 'ONSITE',
      employmentType: 'FULL_TIME',
      probationStatus: 'CONFIRMED',
      pan: 'ABCDE1111A',
      aadhaar: '111122223333',
      bankName: 'HDFC Bank',
      bankAccountNumber: '50100111111111',
      bankIfsc: 'HDFC0000060',
      currentAddress: { line1: 'Penthouse 12, Indiranagar', city: 'Bengaluru', state: 'Karnataka', postalCode: '560038', country: 'India' },
      permanentAddress: { sameAsCurrent: true },
    },
  });

  const rahulEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0002' } },
    update: { managerId: ceoEmp.id },
    create: {
      companyId: company.id,
      employeeCode: 'EMP-0002',
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'rahul.verma@bizcore.io',
      phone: '+91 98200 12345',
      gender: 'MALE',
      bloodGroup: 'B+',
      maritalStatus: 'MARRIED',
      joiningDate: new Date('2024-03-01'),
      departmentId: engDept.id,
      designationId: engDesig.id,
      managerId: ceoEmp.id,
      status: 'ACTIVE',
      workMode: 'HYBRID',
      employmentType: 'FULL_TIME',
      probationStatus: 'CONFIRMED',
      pan: 'ABCPV9876R',
      aadhaar: '888877776666',
      bankName: 'ICICI Bank',
      bankAccountNumber: '000201509876',
      bankIfsc: 'ICIC0000002',
      currentAddress: { line1: '404 Green Glen Layout, Bellandur', city: 'Bengaluru', state: 'Karnataka', postalCode: '560103', country: 'India' },
    },
  });

  const vikramEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0003' } },
    update: { managerId: ceoEmp.id },
    create: {
      companyId: company.id,
      employeeCode: 'EMP-0003',
      firstName: 'Vikram',
      lastName: 'Mehta',
      email: 'vikram.mehta@bizcore.io',
      phone: '+91 98200 67890',
      gender: 'MALE',
      bloodGroup: 'A+',
      maritalStatus: 'SINGLE',
      joiningDate: new Date('2024-06-15'),
      departmentId: salesDept.id,
      designationId: salesDesig.id,
      managerId: ceoEmp.id,
      status: 'ACTIVE',
      workMode: 'ONSITE',
      employmentType: 'FULL_TIME',
      probationStatus: 'CONFIRMED',
      pan: 'ABCPM5432M',
      aadhaar: '555544443333',
      bankName: 'Axis Bank',
      bankAccountNumber: '918020012345678',
      bankIfsc: 'UTIB0000018',
    },
  });

  const poojaEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0001' } },
    update: { managerId: ceoEmp.id },
    create: {
      companyId: company.id,
      employeeCode: 'EMP-0001',
      firstName: 'Pooja',
      lastName: 'Sharma',
      email: 'pooja.sharma@bizcore.io',
      phone: '+91 98200 54321',
      gender: 'FEMALE',
      bloodGroup: 'O+',
      maritalStatus: 'MARRIED',
      dateOfBirth: new Date('1994-05-18'),
      joiningDate: new Date('2024-01-15'),
      departmentId: financeDept.id,
      designationId: accountantDesig.id,
      managerId: ceoEmp.id,
      status: 'ACTIVE',
      workMode: 'ONSITE',
      employmentType: 'FULL_TIME',
      probationStatus: 'CONFIRMED',
      pan: 'ABCPS1234D',
      aadhaar: '987654321098',
      bankName: 'HDFC Bank',
      bankAccountNumber: '50100234567890',
      bankIfsc: 'HDFC0000060',
      emergencyContactName: 'Rajesh Sharma',
      emergencyContactRelation: 'Spouse',
      emergencyContactPhone: '+91 98200 99999',
    },
  });

  // Seed Functional Squads / Teams
  const coreEngTeam = await prisma.team.upsert({
    where: { companyId_code: { companyId: company.id, code: 'CORE-ENG' } },
    update: { teamLeadId: rahulEmp.id },
    create: {
      companyId: company.id,
      name: 'Core Platform Engineering',
      code: 'CORE-ENG',
      description: 'Distributed ledger, ERP backend microservices, and core database architecture squad.',
      departmentId: engDept.id,
      teamLeadId: rahulEmp.id,
    },
  });

  const salesOpsTeam = await prisma.team.upsert({
    where: { companyId_code: { companyId: company.id, code: 'SALES-OPS' } },
    update: { teamLeadId: vikramEmp.id },
    create: {
      companyId: company.id,
      name: 'Growth & Enterprise Sales',
      code: 'SALES-OPS',
      description: 'Direct enterprise sales, deal closing, and inbound attribution syndication pipeline.',
      departmentId: salesDept.id,
      teamLeadId: vikramEmp.id,
    },
  });

  // Additional Engineers reporting to Rahul (EMP-0002) in Core Platform Team
  const snehaEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0004' } },
    update: { managerId: rahulEmp.id, teamId: coreEngTeam.id },
    create: {
      companyId: company.id,
      employeeCode: 'EMP-0004',
      firstName: 'Sneha',
      lastName: 'Patel',
      email: 'sneha.patel@bizcore.io',
      phone: '+91 98200 44444',
      gender: 'FEMALE',
      bloodGroup: 'AB+',
      maritalStatus: 'SINGLE',
      joiningDate: new Date('2024-08-01'),
      departmentId: engDept.id,
      designationId: engDesig.id,
      managerId: rahulEmp.id,
      teamId: coreEngTeam.id,
      status: 'ACTIVE',
      workMode: 'REMOTE',
      employmentType: 'FULL_TIME',
      probationStatus: 'CONFIRMED',
      pan: 'ABCSP4444P',
      aadhaar: '444433332222',
    },
  });

  const arjunEmp = await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0005' } },
    update: { managerId: rahulEmp.id, teamId: coreEngTeam.id },
    create: {
      companyId: company.id,
      employeeCode: 'EMP-0005',
      firstName: 'Arjun',
      lastName: 'Nair',
      email: 'arjun.nair@bizcore.io',
      phone: '+91 98200 55555',
      gender: 'MALE',
      bloodGroup: 'B-',
      maritalStatus: 'SINGLE',
      joiningDate: new Date('2026-01-10'),
      departmentId: engDept.id,
      designationId: engDesig.id,
      managerId: rahulEmp.id,
      teamId: coreEngTeam.id,
      status: 'PROBATION',
      workMode: 'HYBRID',
      employmentType: 'FULL_TIME',
      probationPeriodDays: 90,
      probationStatus: 'IN_PROBATION',
      pan: 'ABCAN5555A',
      aadhaar: '555566667777',
    },
  });

  // Assign Rahul, Vikram, Pooja to their respective squads
  await prisma.employee.update({ where: { id: rahulEmp.id }, data: { teamId: coreEngTeam.id } });
  await prisma.employee.update({ where: { id: vikramEmp.id }, data: { teamId: salesOpsTeam.id } });

  // 15. Employee Documents Vault
  console.log('15. Seeding Employee Documents Vault...');
  const sampleDocs = [
    {
      employeeId: poojaEmp.id,
      documentType: 'AADHAAR',
      title: 'Aadhaar Card Verification',
      fileName: 'pooja_aadhaar_verified.pdf',
      fileUrl: 'https://storage.bizcore.io/docs/pooja_aadhaar_verified.pdf',
      status: 'VERIFIED',
      verifiedBy: 'HR Admin',
      verifiedAt: new Date(),
    },
    {
      employeeId: poojaEmp.id,
      documentType: 'PAN',
      title: 'Income Tax PAN Document',
      fileName: 'pooja_pan_card.pdf',
      fileUrl: 'https://storage.bizcore.io/docs/pooja_pan_card.pdf',
      status: 'VERIFIED',
      verifiedBy: 'HR Admin',
      verifiedAt: new Date(),
    },
    {
      employeeId: rahulEmp.id,
      documentType: 'OFFER_LETTER',
      title: 'Countersigned Appointment Letter',
      fileName: 'rahul_verma_offer_letter.pdf',
      fileUrl: 'https://storage.bizcore.io/docs/rahul_offer_letter.pdf',
      status: 'VERIFIED',
      verifiedBy: 'Aditya Roy (CEO)',
      verifiedAt: new Date('2024-03-01'),
    },
    {
      employeeId: arjunEmp.id,
      documentType: 'RESUME',
      title: 'Technical Profile & CV',
      fileName: 'arjun_nair_frontend_cv.pdf',
      fileUrl: 'https://storage.bizcore.io/docs/arjun_nair_cv.pdf',
      status: 'VERIFIED',
      verifiedBy: 'Rahul Verma (Engineering Head)',
      verifiedAt: new Date('2026-01-10'),
    },
  ];

  for (const doc of sampleDocs) {
    const existing = await prisma.employeeDocument.findFirst({
      where: { companyId: company.id, employeeId: doc.employeeId, title: doc.title },
    });
    if (!existing) {
      await prisma.employeeDocument.create({
        data: {
          companyId: company.id,
          employeeId: doc.employeeId,
          documentType: doc.documentType,
          title: doc.title,
          fileName: doc.fileName,
          fileUrl: doc.fileUrl,
          fileSize: 1048576,
          mimeType: 'application/pdf',
          status: doc.status,
          verifiedBy: doc.verifiedBy,
          verifiedAt: doc.verifiedAt,
        },
      });
    }
  }

  const emp2 = rahulEmp;
  const emp3 = vikramEmp;

  // 16. Recruitment & ATS Jobs (including job-101 for magic links!)
  console.log('16. Seeding Recruitment Requisitions & Magic Links...');
  const job1 = await prisma.jobRequisition.upsert({
    where: { id: 'job-101' },
    update: {
      title: 'Senior Backend Engineer (NestJS / Prisma)',
      status: 'PUBLISHED',
    },
    create: {
      id: 'job-101',
      companyId: company.id,
      title: 'Senior Backend Engineer (NestJS / Prisma)',
      department: 'Engineering',
      location: 'Bangalore (Hybrid)',
      type: 'Full Time',
      openings: 3,
      description:
        'We are seeking a Senior Backend Engineer to architect, build, and optimize high-throughput distributed ERP services using NestJS, TypeScript, Prisma, and PostgreSQL.',
      status: 'PUBLISHED',
    },
  });

  const job2 = await prisma.jobRequisition.upsert({
    where: { id: 'job-102' },
    update: {},
    create: {
      id: 'job-102',
      companyId: company.id,
      title: 'Product Design Lead (Design Systems)',
      department: 'Product & Design',
      location: 'Remote',
      type: 'Full Time',
      openings: 1,
      description:
        'Lead our multi-tenant UI design system across desktop and web, creating accessible, human-centric components in Figma and Tailwind CSS.',
      status: 'PUBLISHED',
    },
  });

  const job3 = await prisma.jobRequisition.upsert({
    where: { id: 'job-103' },
    update: {},
    create: {
      id: 'job-103',
      companyId: company.id,
      title: 'Enterprise Account Executive',
      department: 'Sales & BD',
      location: 'Mumbai (Onsite)',
      type: 'Full Time',
      openings: 2,
      description:
        'Drive large-scale enterprise customer acquisition, orchestrate complex procurement cycles, and evangelize the BizCore ERP solution suite.',
      status: 'PUBLISHED',
    },
  });

  // Magic links
  const existingLinks = await prisma.jobMagicLink.count({ where: { jobId: 'job-101' } });
  if (existingLinks === 0) {
    await prisma.jobMagicLink.createMany({
      data: [
        { companyId: company.id, jobId: job1.id, source: 'LINKEDIN' },
        { companyId: company.id, jobId: job1.id, source: 'NAUKRI' },
        { companyId: company.id, jobId: job1.id, source: 'INDEED' },
        { companyId: company.id, jobId: job1.id, source: 'DIRECT' },
      ],
    });
  }

  // 17. Candidate Applications & Interview Scorecards
  console.log('17. Seeding Candidate Applications & Scorecards...');
  const app1 = await prisma.jobApplication.upsert({
    where: { id: 'app-01' },
    update: {},
    create: {
      id: 'app-01',
      companyId: company.id,
      jobId: job1.id,
      candidateName: 'Aditya Rao',
      email: 'aditya.rao@gmail.com',
      phone: '+91 98111 22334',
      stage: 'INTERVIEW',
      scorecardRating: new Prisma.Decimal(4.5),
      notes: 'Attribution: linkedin / job_post\nStrong experience with PostgreSQL query tuning.',
    },
  });

  await prisma.jobApplication.upsert({
    where: { id: 'app-02' },
    update: {},
    create: {
      id: 'app-02',
      companyId: company.id,
      jobId: job1.id,
      candidateName: 'Neha Deshmukh',
      email: 'neha.deshmukh@outlook.com',
      phone: '+91 98222 33445',
      stage: 'OFFER',
      scorecardRating: new Prisma.Decimal(4.8),
      notes: 'Attribution: naukri / job_board\nAccepted verbal offer. Handoff to onboarding ready.',
    },
  });

  await prisma.jobApplication.upsert({
    where: { id: 'app-03' },
    update: {},
    create: {
      id: 'app-03',
      companyId: company.id,
      jobId: job2.id,
      candidateName: 'Siddharth Roy',
      email: 'sid.roy@figma.io',
      phone: '+91 98333 44556',
      stage: 'SCREENING',
      scorecardRating: new Prisma.Decimal(4.0),
      notes: 'Attribution: indeed / cpc\nPortfolio review scheduled.',
    },
  });

  const existingScorecard = await prisma.interviewScorecard.count({ where: { applicationId: app1.id } });
  if (existingScorecard === 0) {
    await prisma.interviewScorecard.create({
      data: {
        companyId: company.id,
        applicationId: app1.id,
        interviewerId: adminUser.id,
        technicalRating: new Prisma.Decimal(4.5),
        cultureRating: new Prisma.Decimal(4.5),
        recommendation: 'STRONG_HIRE',
        notes: 'High technical competence with NestJS dependency injection and Prisma transactions.',
      },
    });
  }

  // 18. Candidate Onboarding
  console.log('18. Seeding Candidate Onboarding...');
  await prisma.onboardingCandidate.upsert({
    where: { id: 'onb-01' },
    update: {},
    create: {
      id: 'onb-01',
      companyId: company.id,
      fullName: 'Neha Deshmukh',
      email: 'neha.deshmukh@outlook.com',
      phone: '+91 98222 33445',
      roleTitle: 'Senior Backend Engineer',
      department: 'Engineering',
      joiningDate: new Date('2026-03-01'),
      stage: 'OFFER_SIGNED',
    },
  });

  await prisma.onboardingCandidate.upsert({
    where: { id: 'onb-02' },
    update: {},
    create: {
      id: 'onb-02',
      companyId: company.id,
      fullName: 'Suresh Menon',
      email: 'suresh.menon@techcorp.in',
      phone: '+91 98333 44556',
      roleTitle: 'Product Manager (Core ERP)',
      department: 'Product & Design',
      joiningDate: new Date('2026-03-15'),
      stage: 'DOCS_UPLOADED',
    },
  });

  await prisma.onboardingCandidate.upsert({
    where: { id: 'onb-03' },
    update: {},
    create: {
      id: 'onb-03',
      companyId: company.id,
      fullName: 'Kavita Patel',
      email: 'kavita.patel@gmail.com',
      phone: '+91 98444 55667',
      roleTitle: 'Talent Acquisition Specialist',
      department: 'Human Resources',
      joiningDate: new Date('2026-03-05'),
      stage: 'INVITE_SENT',
    },
  });

  // 19. Performance Cycle & Appraisal Reviews
  console.log('19. Seeding Performance Cycle & Reviews...');
  const cycle = await prisma.performanceCycle.upsert({
    where: { id: 'cycle-2026' },
    update: {},
    create: {
      id: 'cycle-2026',
      companyId: company.id,
      name: 'FY2026 Annual Performance Cycle',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-12-31'),
      status: 'ACTIVE',
    },
  });

  await prisma.performanceReview.upsert({
    where: { cycleId_employeeId: { cycleId: cycle.id, employeeId: emp2.id } },
    update: {},
    create: {
      companyId: company.id,
      cycleId: cycle.id,
      employeeId: emp2.id,
      selfRating: new Prisma.Decimal(4.0),
      managerRating: new Prisma.Decimal(4.2),
      finalRating: new Prisma.Decimal(4.1),
      status: 'MANAGER_REVIEW',
      comments: 'Consistently delivers clean code and mentors junior devs.',
    },
  });

  await prisma.probationReview.upsert({
    where: { id: 'prob-01' },
    update: {},
    create: {
      id: 'prob-01',
      companyId: company.id,
      employeeId: emp2.id,
      dueDate: new Date('2026-03-01'),
      status: 'CONFIRMED',
      managerComments: 'Probation completed with stellar marks.',
    },
  });

  // 20. Offboarding Exits & Alumni
  console.log('20. Seeding Offboarding Exits & Alumni...');
  await prisma.offboardingExit.upsert({
    where: { id: 'exit-01' },
    update: {},
    create: {
      id: 'exit-01',
      companyId: company.id,
      employeeId: emp3.id,
      lastWorkingDay: new Date('2026-03-10'),
      reason: 'Career Opportunity',
      itClearance: true,
      financeClearance: false,
      managerClearance: true,
      hrClearance: false,
      status: 'IN_CLEARANCE',
      notes: 'Handover in progress with regional sales team.',
    },
  });

  await prisma.alumniProfile.upsert({
    where: { id: 'alumni-01' },
    update: {},
    create: {
      id: 'alumni-01',
      companyId: company.id,
      employeeId: 'emp-legacy-01',
      employeeCode: 'EMP-0003',
      fullName: 'Sameer Joshi',
      personalEmail: 'sameer.joshi@gmail.com',
      department: 'Finance & Accounts',
      designation: 'Senior Accountant',
      joiningDate: new Date('2024-01-01'),
      relievedDate: new Date('2025-12-31'),
      tenureMonths: 24,
    },
  });

  // 21. Global Payroll Formula & Config
  console.log('21. Seeding Global Payroll Config...');
  await prisma.payrollGlobalConfig.upsert({
    where: { companyId: company.id },
    update: {},
    create: {
      companyId: company.id,
      basicPct: new Prisma.Decimal(50),
      hraPct: new Prisma.Decimal(50),
      pfPct: new Prisma.Decimal(12),
      pfCap: new Prisma.Decimal(1800),
      esiPct: new Prisma.Decimal(0.75),
      esiThreshold: new Prisma.Decimal(21000),
      professionalTax: new Prisma.Decimal(200),
      customAllowances: [
        { id: 'ca-1', name: 'Performance Bonus', type: 'PERCENTAGE', value: 10 },
        { id: 'ca-2', name: 'Internet & Remote Allowance', type: 'FLAT', value: 1500 },
      ],
      customDeductions: [
        { id: 'cd-1', name: 'Staff Welfare Fund', type: 'FLAT', value: 250 },
      ],
    },
  });


  console.log('\n🎉 BizCore Flagship Database Seed Completed Successfully!');
  console.log('👉 Default Login Credentials:');
  console.log('   Company Slug: acme-corp');
  console.log('   Email:        admin@bizcore.io');
  console.log('   Password:     Password@123\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
