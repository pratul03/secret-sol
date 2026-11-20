export interface EmployeeItem {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  joiningDate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  baseSalary?: number;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName?: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'ON_LEAVE' | 'LATE';
  workHours?: number;
}

export interface LeaveRequestItem {
  id: string;
  employeeId: string;
  employeeName?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface PayrollRunItem {
  id: string;
  month: number;
  year: number;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  status: 'DRAFT' | 'CALCULATED' | 'APPROVED' | 'DISBURSED';
  employeeCount: number;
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
