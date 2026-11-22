export interface DepartmentItem {
  id: string;
  name: string;
  code?: string;
  description?: string;
  employeeCount?: number;
  createdAt?: string;
}

export interface DesignationItem {
  id: string;
  name: string;
  code?: string;
  description?: string;
  departmentId?: string;
  department?: DepartmentItem;
  createdAt?: string;
}

export interface TeamItem {
  id: string;
  companyId?: string;
  departmentId?: string;
  department?: DepartmentItem;
  teamLeadId?: string;
  teamLead?: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    avatar?: string;
  };
  name: string;
  code: string;
  description?: string;
  isActive?: boolean;
  members?: Array<{
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    avatar?: string;
    status?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeDocumentItem {
  id: string;
  companyId?: string;
  employeeId: string;
  documentType:
    | 'AADHAAR'
    | 'PAN'
    | 'RESUME'
    | 'OFFER_LETTER'
    | 'EXPERIENCE_LETTER'
    | 'EDUCATION_CERTIFICATE'
    | 'OTHER';
  title: string;
  fileName: string;
  fileUrl: string;
  fileSize?: number;
  mimeType?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeItem {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  bloodGroup?: string;
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
  departmentId?: string;
  department?: DepartmentItem | string;
  designationId?: string;
  designation?: DesignationItem | string;
  teamId?: string;
  team?: TeamItem;
  managerId?: string;
  manager?: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email?: string;
    phone?: string;
    avatar?: string;
    designation?: DesignationItem;
  };
  directReports?: Array<{
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email?: string;
    avatar?: string;
    status?: string;
    designation?: DesignationItem;
  }>;
  documents?: EmployeeDocumentItem[];
  joiningDate: string;
  confirmationDate?: string;
  relievingDate?: string;
  status:
    | 'ACTIVE'
    | 'INACTIVE'
    | 'PROBATION'
    | 'NOTICE_PERIOD'
    | 'ON_LEAVE'
    | 'TERMINATED'
    | 'RESIGNED';
  employmentType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
  workMode?: 'ONSITE' | 'REMOTE' | 'HYBRID';
  probationPeriodDays?: number;
  probationEndDate?: string;
  probationStatus?: 'IN_PROBATION' | 'CONFIRMED' | 'EXTENDED';
  noticePeriodDays?: number;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  currentAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  permanentAddress?: {
    sameAsCurrent?: boolean;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  baseSalary?: number;
  pan?: string;
  aadhaar?: string;
  uan?: string;
  pfNumber?: string;
  esiNumber?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankName?: string;
  customFields?: Record<string, unknown>;
  _count?: { directReports?: number; documents?: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface HierarchyTreeNode extends Omit<EmployeeItem, 'directReports'> {
  directReports: HierarchyTreeNode[];
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName?: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: DepartmentItem | string;
  };
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'ON_LEAVE' | 'LATE' | 'HOLIDAY' | 'WEEK_OFF';
  workHours?: number;
  totalHours?: number;
  source?: 'WEB' | 'MOBILE' | 'BIOMETRIC';
  notes?: string;
}

export interface AttendanceRegularizationItem {
  id: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: DepartmentItem | string;
  };
  attendanceDate: string;
  requestedCheckIn?: string;
  requestedCheckOut?: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt?: string;
}

export interface HolidayItem {
  id: string;
  name: string;
  date: string;
  year: number;
  isOptional: boolean;
  createdAt?: string;
}

export interface WorkShiftItem {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  halfDayMinutes: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface LeaveTypeItem {
  id: string;
  name: string;
  code: string;
  daysPerYear: number;
  isCarryForward: boolean;
  maxCarryForwardDays?: number;
  requiresApproval: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface LeaveBalanceItem {
  id: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
  leaveTypeId: string;
  leaveType?: LeaveTypeItem;
  year: number;
  allocatedDays: number;
  usedDays: number;
  pendingDays: number;
  balanceDays: number;
}

export interface LeaveRequestItem {
  id: string;
  employeeId: string;
  employeeName?: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: DepartmentItem | string;
  };
  leaveTypeId?: string;
  leaveType: string | LeaveTypeItem;
  startDate: string;
  endDate: string;
  days?: number;
  totalDays?: number;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt?: string;
}

export interface SalaryStructureItem {
  id: string;
  name: string;
  description?: string;
  ctc: number;
  basic: number;
  hra: number;
  specialAllowance: number;
  employerPf: number;
  employerEsi: number;
  isActive: boolean;
  createdAt?: string;
}

export interface PayrollRunItem {
  id: string;
  month: number;
  year: number;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  status: 'DRAFT' | 'CALCULATED' | 'APPROVED' | 'DISBURSED' | 'PROCESSING' | 'PAID';
  employeeCount: number;
  paymentDate?: string;
  notes?: string;
  createdAt?: string;
}

export interface PayslipItem {
  id: string;
  payrollRunId: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: DepartmentItem | string;
    designation?: DesignationItem | string;
    pan?: string;
    bankAccountNumber?: string;
    bankIfsc?: string;
  };
  month: number;
  year: number;
  workingDays: number;
  presentDays: number;
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  basic: number;
  hra: number;
  specialAllowance: number;
  grossEarnings: number;
  employeePf: number;
  employeeEsi: number;
  professionalTax: number;
  tds: number;
  totalDeductions: number;
  netPay: number;
  status: 'GENERATED' | 'PAID';
  createdAt?: string;
}

export interface ExpenseCategoryItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  maxLimit?: number;
  isActive: boolean;
  createdAt?: string;
}

export interface ExpenseClaimItem {
  id: string;
  claimNumber: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: DepartmentItem | string;
  };
  categoryId: string;
  category?: ExpenseCategoryItem;
  amount: number;
  claimDate: string;
  receiptUrl?: string;
  notes?: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'PAID';
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  paidAt?: string;
  createdAt?: string;
}

export interface JobRequisitionItem {
  id: string;
  jobCode?: string;
  title: string;
  department: string;
  designation?: string;
  location: string;
  workMode?: 'ON_SITE' | 'HYBRID' | 'REMOTE';
  type: string;
  openings: number;
  experienceMin?: number;
  experienceMax?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  showSalary?: boolean;
  skills?: string[];
  description?: string;
  responsibilities?: string;
  requirements?: string;
  benefits?: string;
  deadline?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ON_HOLD' | 'CLOSED';
  magicLinks?: { source: string; url: string }[];
  createdAt?: string;
}

export interface JobApplicationItem {
  id: string;
  jobId: string;
  jobTitle?: string;
  candidateName: string;
  email: string;
  phone?: string;
  currentCity?: string;
  currentCompany?: string;
  currentDesignation?: string;
  experienceYears?: number;
  currentCtc?: number;
  expectedCtc?: number;
  noticePeriod?: string;
  skills?: string[];
  portfolioUrl?: string;
  linkedInUrl?: string;
  resumeFileName?: string;
  resumeFileSize?: number;
  resumeUrl?: string;
  coverLetter?: string;
  consentAccepted?: boolean;
  stage: 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';
  scorecardRating?: number;
  notes?: string;
  appliedAt: string;
}

export interface OnboardingCandidateItem {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  roleTitle: string;
  department: string;
  joiningDate: string;
  stage: 'INVITE_SENT' | 'DOCS_UPLOADED' | 'DOCS_VERIFIED' | 'OFFER_SIGNED' | 'CONVERTED';
  documents?: { name: string; status: 'PENDING' | 'VERIFIED' | 'REJECTED' }[];
}

export interface PerformanceReviewItem {
  id: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  cycleName: string;
  selfRating?: number;
  managerRating?: number;
  finalRating?: number;
  status: 'SELF_REVIEW' | 'MANAGER_REVIEW' | 'HR_REVIEW' | 'COMPLETED';
}

export interface OffboardingExitItem {
  id: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  lastWorkingDay: string;
  reason: string;
  itClearance: boolean;
  financeClearance: boolean;
  managerClearance: boolean;
  hrClearance: boolean;
  status: 'INITIATED' | 'IN_CLEARANCE' | 'CLEARED' | 'COMPLETED';
}

export interface LeadItem {
  id: string;
  leadCode?: string;
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  source?: string;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'LOST' | 'CONVERTED';
  estimatedValue?: number;
}

export interface DealItem {
  id: string;
  title: string;
  amount: number;
  stage: 'PROSPECTING' | 'QUALIFICATION' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
  probability?: number;
  closingDate?: string;
  contactName?: string;
}

export interface SalesOrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  orderDate: string;
  grandTotal: number;
  status: 'DRAFT' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
}

export interface SalesInvoiceItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  grandTotal: number;
  balanceDue: number;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
}

export interface ProductItem {
  id: string;
  code: string;
  name: string;
  category?: string;
  unit: string;
  sellingPrice: number;
  costPrice: number;
  currentStock: number;
  reorderLevel: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface PurchaseOrderItem {
  id: string;
  poNumber: string;
  supplierName: string;
  orderDate: string;
  grandTotal: number;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RECEIVED' | 'CANCELLED';
}

export interface JournalEntryItem {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  totalDebit: number;
  totalCredit: number;
  status: 'DRAFT' | 'POSTED';
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  clientName?: string;
  startDate: string;
  endDate?: string;
  budget?: number;
  status: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  progress: number;
}
