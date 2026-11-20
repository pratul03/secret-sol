import { PrismaClient } from '@prisma/client';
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
  await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'ENG' } },
    update: {},
    create: { companyId: company.id, name: 'Engineering', code: 'ENG' },
  });

  const financeDept = await prisma.department.upsert({
    where: { companyId_code: { companyId: company.id, code: 'FIN' } },
    update: {},
    create: { companyId: company.id, name: 'Finance & Accounts', code: 'FIN' },
  });

  const accountantDesig = await prisma.designation.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Senior Accountant' } },
    update: {},
    create: { companyId: company.id, name: 'Senior Accountant', level: 3 },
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

  // 14. HRMS Employee Sample
  console.log('14. Seeding Sample Employee...');
  await prisma.employee.upsert({
    where: { companyId_employeeCode: { companyId: company.id, employeeCode: 'EMP-0001' } },
    update: {},
    create: {
      companyId: company.id,
      userId: adminUser.id,
      employeeCode: 'EMP-0001',
      firstName: 'Pooja',
      lastName: 'Sharma',
      email: 'pooja.sharma@bizcore.io',
      phone: '+91 98200 54321',
      gender: 'FEMALE',
      dateOfBirth: new Date('1994-05-18'),
      joiningDate: new Date('2024-01-15'),
      departmentId: financeDept.id,
      designationId: accountantDesig.id,
      status: 'ACTIVE',
      pan: 'ABCPS1234D',
      aadhaar: '987654321098',
      bankName: 'HDFC Bank',
      bankAccountNumber: '50100234567890',
      bankIfsc: 'HDFC0000060',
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
