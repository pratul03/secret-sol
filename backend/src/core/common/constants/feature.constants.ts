export type FeatureCode = number;

export interface FeatureDefinition {
  code: FeatureCode;
  key: string;
  requires: FeatureCode[];
}

export const FEATURE = {
  CORE: { code: 100, key: 'core', requires: [] },
  INBOX: { code: 105, key: 'inbox', requires: [100] },
  PORTALS: { code: 110, key: 'portals', requires: [100] },
  HR_EMPLOYEE: { code: 201, key: 'hr.employee', requires: [100] },
  HR_ATTENDANCE: { code: 202, key: 'hr.attendance', requires: [201] },
  HR_LEAVE: { code: 203, key: 'hr.leave', requires: [201] },
  HR_PAYROLL: { code: 204, key: 'hr.payroll', requires: [201, 202, 203] },
  HR_RECRUITMENT: { code: 205, key: 'hr.recruitment', requires: [201] },
  HR_PERFORMANCE: { code: 206, key: 'hr.performance', requires: [201] },
  CRM_LEADS: { code: 301, key: 'crm.leads', requires: [100] },
  CRM_DEALS: { code: 302, key: 'crm.deals', requires: [301] },
  CRM_CONTRACTS: { code: 303, key: 'crm.contracts', requires: [302] },
  SALES: { code: 401, key: 'sales', requires: [100] },
  INVENTORY: { code: 402, key: 'inventory', requires: [100] },
  FIELD_SERVICE: { code: 450, key: 'field_service', requires: [100] },
  PURCHASE: { code: 501, key: 'purchase', requires: [100] },
  MANUFACTURING: { code: 601, key: 'manufacturing', requires: [402, 501] },
  LOGISTICS: { code: 701, key: 'logistics', requires: [401] },
  ACCOUNTING: { code: 801, key: 'accounting', requires: [100] },
  PROJECTS: { code: 851, key: 'projects', requires: [100] },
  ANALYTICS: { code: 860, key: 'analytics', requires: [100] },
  ASK_AI: { code: 900, key: 'ask', requires: [100] },
  WHATSAPP: { code: 910, key: 'whatsapp', requires: [100] },
  BIOMETRIC: { code: 911, key: 'biometric', requires: [202] },
  ESIGN: { code: 912, key: 'esign', requires: [100] },
} as const satisfies Record<string, FeatureDefinition>;

export type FeatureKey = keyof typeof FEATURE;

/**
 * Find a feature definition by its numeric code.
 */
export function findFeatureByCode(code: FeatureCode): FeatureDefinition | undefined {
  return Object.values(FEATURE).find((f) => f.code === code);
}

/**
 * Validate that all required feature dependencies are present.
 * Throws a descriptive error if any are missing.
 */
export function validateFeatureDeps(enabledCodes: FeatureCode[]): void {
  const enabledSet = new Set(enabledCodes);

  for (const code of enabledCodes) {
    const feature = findFeatureByCode(code);
    if (!feature) continue;

    for (const dep of feature.requires) {
      if (!enabledSet.has(dep)) {
        const depFeature = findFeatureByCode(dep);
        const depName = depFeature ? `${depFeature.key} (${dep})` : String(dep);
        throw new Error(
          `Feature "${feature.key}" (code ${feature.code}) requires feature ${depName} ` +
            `but it is not in FEATURE_CODES. Add code ${dep} to satisfy the dependency.`,
        );
      }
    }
  }
}
