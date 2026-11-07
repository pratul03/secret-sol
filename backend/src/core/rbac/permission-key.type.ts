/**
 * Permission keys follow the format: `${module}.${resource}.${action}`
 * e.g., 'sales.orders.read', 'hrms.payroll.run', 'core.roles.create'
 */
export type PermissionKey = string;

export interface UserPermissionPayload {
  key: PermissionKey;
  dataScope: string;
  fieldRestrictions?: Record<string, unknown> | null;
}
