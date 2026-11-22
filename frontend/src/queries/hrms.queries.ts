import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  EmployeeItem,
  DepartmentItem,
  DesignationItem,
  TeamItem,
  EmployeeDocumentItem,
  HierarchyTreeNode,
  AttendanceRecord,
  AttendanceRegularizationItem,
  HolidayItem,
  WorkShiftItem,
  LeaveTypeItem,
  LeaveBalanceItem,
  LeaveRequestItem,
  SalaryStructureItem,
  PayrollRunItem,
  PayslipItem,
  ExpenseCategoryItem,
  ExpenseClaimItem,
} from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const HRMS_KEYS = {
  employees: (params?: PaginationParams) => ['hrms', 'employees', params] as const,
  employee: (id: string) => ['hrms', 'employees', id] as const,
  employeeDocuments: (employeeId: string) => ['hrms', 'employees', employeeId, 'documents'] as const,
  hierarchyTree: () => ['hrms', 'employees', 'hierarchy', 'tree'] as const,
  departments: () => ['hrms', 'departments'] as const,
  designations: () => ['hrms', 'designations'] as const,
  teams: (params?: PaginationParams & { departmentId?: string; teamLeadId?: string }) =>
    ['hrms', 'teams', params] as const,
  team: (id: string) => ['hrms', 'teams', id] as const,
  attendance: (params?: PaginationParams) => ['hrms', 'attendance', params] as const,
  regularizations: (params?: PaginationParams) => ['hrms', 'regularizations', params] as const,
  holidays: (params?: { year?: number }) => ['hrms', 'holidays', params] as const,
  shifts: () => ['hrms', 'shifts'] as const,
  leave: (params?: PaginationParams) => ['hrms', 'leave', params] as const,
  leaveBalances: (params?: { employeeId?: string; year?: number }) =>
    ['hrms', 'leave-balances', params] as const,
  leaveTypes: () => ['hrms', 'leave-types'] as const,
  payroll: (params?: PaginationParams) => ['hrms', 'payroll', params] as const,
  payrollRun: (id: string) => ['hrms', 'payroll', id] as const,
  salaryStructures: () => ['hrms', 'salary-structures'] as const,
  payslips: (params?: PaginationParams & { employeeId?: string; month?: number; year?: number }) =>
    ['hrms', 'payslips', params] as const,
  payslip: (id: string) => ['hrms', 'payslips', id] as const,
  expenses: (params?: PaginationParams & { status?: string }) =>
    ['hrms', 'expenses', params] as const,
  expenseCategories: () => ['hrms', 'expense-categories'] as const,
};

// ==========================================
// 1. Employees & Org Structure
// ==========================================

export function useEmployees(params?: PaginationParams) {
  return useQuery({
    queryKey: HRMS_KEYS.employees(params),
    queryFn: async () => {
      const res = await api.get<{ data: EmployeeItem[]; total: number }>(
        '/hrms/employees',
        { params }
      );
      return res.data;
    },
  });
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: HRMS_KEYS.employee(id),
    queryFn: async () => {
      const res = await api.get<EmployeeItem>(`/hrms/employees/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<EmployeeItem>) => {
      const res = await api.post<EmployeeItem>('/hrms/employees', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<EmployeeItem> }) => {
      const res = await api.patch<EmployeeItem>(`/hrms/employees/${id}`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employee(variables.id) });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/hrms/employees/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: HRMS_KEYS.departments(),
    queryFn: async () => {
      const res = await api.get<DepartmentItem[]>('/hrms/departments');
      return res.data;
    },
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; code?: string; description?: string }) => {
      const res = await api.post<DepartmentItem>('/hrms/departments', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.departments() });
    },
  });
}

export function useDesignations() {
  return useQuery({
    queryKey: HRMS_KEYS.designations(),
    queryFn: async () => {
      const res = await api.get<DesignationItem[]>('/hrms/designations');
      return res.data;
    },
  });
}

export function useCreateDesignation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; code?: string; description?: string; departmentId?: string }) => {
      const res = await api.post<DesignationItem>('/hrms/designations', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.designations() });
    },
  });
}

// Teams Hooks
export function useTeams(params?: PaginationParams & { departmentId?: string; teamLeadId?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.teams(params),
    queryFn: async () => {
      const res = await api.get<TeamItem[]>('/hrms/teams', { params });
      return res.data;
    },
  });
}

export function useTeam(id: string) {
  return useQuery({
    queryKey: HRMS_KEYS.team(id),
    queryFn: async () => {
      const res = await api.get<TeamItem>(`/hrms/teams/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<TeamItem>) => {
      const res = await api.post<TeamItem>('/hrms/teams', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'teams'] });
    },
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TeamItem> }) => {
      const res = await api.patch<TeamItem>(`/hrms/teams/${id}`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'teams'] });
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.team(variables.id) });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/hrms/teams/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'teams'] });
    },
  });
}

// Employee Documents Hooks
export function useEmployeeDocuments(employeeId: string) {
  return useQuery({
    queryKey: HRMS_KEYS.employeeDocuments(employeeId),
    queryFn: async () => {
      const res = await api.get<EmployeeDocumentItem[]>(`/hrms/employees/${employeeId}/documents`);
      return res.data;
    },
    enabled: !!employeeId,
  });
}

export function useCreateEmployeeDocument(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<EmployeeDocumentItem>) => {
      const res = await api.post<EmployeeDocumentItem>(`/hrms/employees/${employeeId}/documents`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employeeDocuments(employeeId) });
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employee(employeeId) });
    },
  });
}

export function useUpdateEmployeeDocumentStatus(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ docId, status, notes }: { docId: string; status: string; notes?: string }) => {
      const res = await api.patch<EmployeeDocumentItem>(
        `/hrms/employees/${employeeId}/documents/${docId}/status`,
        { status, notes }
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employeeDocuments(employeeId) });
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employee(employeeId) });
    },
  });
}

export function useDeleteEmployeeDocument(employeeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (docId: string) => {
      const res = await api.delete(`/hrms/employees/${employeeId}/documents/${docId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employeeDocuments(employeeId) });
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.employee(employeeId) });
    },
  });
}

// Reporting Hierarchy Tree Hook
export function useOrgHierarchyTree() {
  return useQuery({
    queryKey: HRMS_KEYS.hierarchyTree(),
    queryFn: async () => {
      const res = await api.get<HierarchyTreeNode[]>('/hrms/employees/hierarchy/tree');
      return res.data;
    },
  });
}

// ==========================================
// 2. Attendance, Shifts & Holidays
// ==========================================

export function useAttendance(params?: PaginationParams & { employeeId?: string; startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.attendance(params),
    queryFn: async () => {
      const res = await api.get<{ data: AttendanceRecord[]; total: number }>(
        '/hrms/attendance/records',
        { params }
      );
      return res.data;
    },
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload?: { latitude?: number; longitude?: number; notes?: string }) => {
      const res = await api.post('/hrms/attendance/check-in', payload || {});
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'attendance'] });
    },
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload?: { notes?: string }) => {
      const res = await api.post('/hrms/attendance/check-out', payload || {});
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'attendance'] });
    },
  });
}

export function useRegularizations(params?: PaginationParams & { status?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.regularizations(params),
    queryFn: async () => {
      const res = await api.get<{ data: AttendanceRegularizationItem[]; total: number }>(
        '/hrms/attendance/regularizations',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateRegularization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      attendanceDate: string;
      requestedCheckIn?: string;
      requestedCheckOut?: string;
      reason: string;
    }) => {
      const res = await api.post('/hrms/attendance/regularize', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'regularizations'] });
    },
  });
}

export function useApproveRegularization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/attendance/regularizations/${id}/approve`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'regularizations'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'attendance'] });
    },
  });
}

export function useRejectRegularization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectionReason }: { id: string; rejectionReason: string }) => {
      const res = await api.post(`/hrms/attendance/regularizations/${id}/reject`, { rejectionReason });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'regularizations'] });
    },
  });
}

export function useHolidays(params?: { year?: number }) {
  return useQuery({
    queryKey: HRMS_KEYS.holidays(params),
    queryFn: async () => {
      const res = await api.get<HolidayItem[]>('/hrms/holidays', { params });
      return res.data;
    },
  });
}

export function useCreateHoliday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; date: string; year: number; isOptional?: boolean }) => {
      const res = await api.post<HolidayItem>('/hrms/holidays', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'holidays'] });
    },
  });
}

export function useShifts() {
  return useQuery({
    queryKey: HRMS_KEYS.shifts(),
    queryFn: async () => {
      const res = await api.get<WorkShiftItem[]>('/hrms/shifts');
      return res.data;
    },
  });
}

export function useCreateWorkShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      startTime: string;
      endTime: string;
      graceMinutes?: number;
      halfDayMinutes?: number;
      isDefault?: boolean;
    }) => {
      const res = await api.post<WorkShiftItem>('/hrms/shifts', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.shifts() });
    },
  });
}

// ==========================================
// 3. Leave Management
// ==========================================

export function useLeaveRequests(params?: PaginationParams & { status?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.leave(params),
    queryFn: async () => {
      const res = await api.get<{ data: LeaveRequestItem[]; total: number }>(
        '/hrms/leave/requests',
        { params }
      );
      return res.data;
    },
  });
}

export function useLeaveTypes() {
  return useQuery({
    queryKey: HRMS_KEYS.leaveTypes(),
    queryFn: async () => {
      const res = await api.get<LeaveTypeItem[]>('/hrms/leave/types');
      return res.data;
    },
  });
}

export function useCreateLeaveType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      code: string;
      daysPerYear: number;
      isCarryForward?: boolean;
      maxCarryForwardDays?: number;
      requiresApproval?: boolean;
    }) => {
      const res = await api.post<LeaveTypeItem>('/hrms/leave/types', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.leaveTypes() });
    },
  });
}

export function useLeaveBalances(params?: { employeeId?: string; year?: number }) {
  return useQuery({
    queryKey: HRMS_KEYS.leaveBalances(params),
    queryFn: async () => {
      const res = await api.get<LeaveBalanceItem[]>('/hrms/leave/balances', { params });
      return res.data;
    },
  });
}

export function useCreateLeaveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      leaveTypeId: string;
      startDate: string;
      endDate: string;
      reason: string;
    }) => {
      const res = await api.post('/hrms/leave/requests', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave-balances'] });
    },
  });
}

export function useApproveLeaveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/leave/requests/${id}/approve`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave-balances'] });
    },
  });
}

export function useRejectLeaveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectionReason }: { id: string; rejectionReason: string }) => {
      const res = await api.post(`/hrms/leave/requests/${id}/reject`, { rejectionReason });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'leave-balances'] });
    },
  });
}

// ==========================================
// 4. Payroll & Salary
// ==========================================

export function usePayrollRuns(params?: PaginationParams & { year?: number; status?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.payroll(params),
    queryFn: async () => {
      const res = await api.get<{ data: PayrollRunItem[]; total: number }>(
        '/hrms/payroll/runs',
        { params }
      );
      return res.data;
    },
  });
}

export function usePayrollRun(id: string) {
  return useQuery({
    queryKey: HRMS_KEYS.payrollRun(id),
    queryFn: async () => {
      const res = await api.get<PayrollRunItem>(`/hrms/payroll/runs/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreatePayrollRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { month: number; year: number; notes?: string }) => {
      const res = await api.post<PayrollRunItem>('/hrms/payroll/runs', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'payroll'] });
    },
  });
}

export function useProcessPayrollRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/payroll/runs/${id}/process`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'payroll'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'payslips'] });
    },
  });
}

export function useApprovePayrollRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/payroll/runs/${id}/approve`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'payroll'] });
    },
  });
}

export function useSalaryStructures() {
  return useQuery({
    queryKey: HRMS_KEYS.salaryStructures(),
    queryFn: async () => {
      const res = await api.get<SalaryStructureItem[]>('/hrms/payroll/structures');
      return res.data;
    },
  });
}

export function useCreateSalaryStructure() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      description?: string;
      ctc: number;
      basic: number;
      hra: number;
      specialAllowance?: number;
      employerPf?: number;
      employerEsi?: number;
    }) => {
      const res = await api.post<SalaryStructureItem>('/hrms/payroll/structures', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.salaryStructures() });
    },
  });
}

export function useAssignSalaryStructure() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      employeeId: string;
      salaryStructureId: string;
      effectiveFrom: string;
      effectiveTo?: string;
      ctc?: number;
      basic?: number;
      hra?: number;
      specialAllowance?: number;
    }) => {
      const res = await api.post('/hrms/payroll/assign', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

export function usePayslips(params?: PaginationParams & { employeeId?: string; month?: number; year?: number }) {
  return useQuery({
    queryKey: HRMS_KEYS.payslips(params),
    queryFn: async () => {
      const res = await api.get<{ data: PayslipItem[]; total: number }>(
        '/hrms/payroll/payslips',
        { params }
      );
      return res.data;
    },
  });
}

export function usePayslip(id: string) {
  return useQuery({
    queryKey: HRMS_KEYS.payslip(id),
    queryFn: async () => {
      const res = await api.get<PayslipItem>(`/hrms/payroll/payslips/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

// ==========================================
// 5. Expenses & Reimbursements
// ==========================================

export function useExpenses(params?: PaginationParams & { status?: string }) {
  return useQuery({
    queryKey: HRMS_KEYS.expenses(params),
    queryFn: async () => {
      const res = await api.get<{ data: ExpenseClaimItem[]; total: number }>(
        '/hrms/expenses/claims',
        { params }
      );
      return res.data;
    },
  });
}

export function useExpenseCategories() {
  return useQuery({
    queryKey: HRMS_KEYS.expenseCategories(),
    queryFn: async () => {
      const res = await api.get<ExpenseCategoryItem[]>('/hrms/expenses/categories');
      return res.data;
    },
  });
}

export function useCreateExpenseCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; code: string; description?: string; maxLimit?: number }) => {
      const res = await api.post<ExpenseCategoryItem>('/hrms/expenses/categories', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HRMS_KEYS.expenseCategories() });
    },
  });
}

export function useCreateExpenseClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      categoryId: string;
      amount: number;
      claimDate: string;
      receiptUrl?: string;
      notes?: string;
    }) => {
      const res = await api.post<ExpenseClaimItem>('/hrms/expenses/claims', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'expenses'] });
    },
  });
}

export function useApproveExpenseClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/expenses/claims/${id}/approve`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'expenses'] });
    },
  });
}

export function useRejectExpenseClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, rejectionReason }: { id: string; rejectionReason: string }) => {
      const res = await api.post(`/hrms/expenses/claims/${id}/reject`, { rejectionReason });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'expenses'] });
    },
  });
}

export function usePayExpenseClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/expenses/claims/${id}/pay`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'expenses'] });
    },
  });
}

// ==========================================
// 6. Global Payroll Formula & Config
// ==========================================

export interface PayrollGlobalConfigItem {
  id?: string;
  companyId?: string;
  basicPercentage: number;
  hraPercentage: number;
  pfPercentage: number;
  pfMonthlyCap: number;
  esiPercentage: number;
  esiGrossThreshold: number;
  profTaxMonthly: number;
  customAllowances?: any[];
  customDeductions?: any[];
}

export function usePayrollGlobalConfig() {
  return useQuery({
    queryKey: ['hrms', 'payroll', 'config'] as const,
    queryFn: async () => {
      const res = await api.get<PayrollGlobalConfigItem>('/hrms/payroll/config');
      return res.data;
    },
  });
}

export function useUpdatePayrollGlobalConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<PayrollGlobalConfigItem>) => {
      const res = await api.put<PayrollGlobalConfigItem>('/hrms/payroll/config', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'payroll', 'config'] });
    },
  });
}

