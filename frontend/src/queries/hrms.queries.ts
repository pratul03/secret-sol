import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  EmployeeItem,
  AttendanceRecord,
  LeaveRequestItem,
  PayrollRunItem,
} from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const HRMS_KEYS = {
  employees: (params?: PaginationParams) => ['hrms', 'employees', params] as const,
  employee: (id: string) => ['hrms', 'employees', id] as const,
  attendance: (params?: PaginationParams) => ['hrms', 'attendance', params] as const,
  leave: (params?: PaginationParams) => ['hrms', 'leave', params] as const,
  payroll: (params?: PaginationParams) => ['hrms', 'payroll', params] as const,
};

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

export function useAttendance(params?: PaginationParams) {
  return useQuery({
    queryKey: HRMS_KEYS.attendance(params),
    queryFn: async () => {
      const res = await api.get<{ data: AttendanceRecord[]; total: number }>(
        '/hrms/attendance',
        { params }
      );
      return res.data;
    },
  });
}

export function useLeaveRequests(params?: PaginationParams) {
  return useQuery({
    queryKey: HRMS_KEYS.leave(params),
    queryFn: async () => {
      const res = await api.get<{ data: LeaveRequestItem[]; total: number }>(
        '/hrms/leave',
        { params }
      );
      return res.data;
    },
  });
}

export function usePayrollRuns(params?: PaginationParams) {
  return useQuery({
    queryKey: HRMS_KEYS.payroll(params),
    queryFn: async () => {
      const res = await api.get<{ data: PayrollRunItem[]; total: number }>(
        '/hrms/payroll',
        { params }
      );
      return res.data;
    },
  });
}
