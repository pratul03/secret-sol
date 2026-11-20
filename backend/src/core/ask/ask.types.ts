import { FeatureCode } from '../common/constants/feature.constants';

export interface AskContext {
  companyId: string;
  userId: string;
  userPermissions: string[];
  branchId?: string;
}

export interface SlotDefinition {
  name: string;
  type: 'dateRange' | 'number' | 'text';
  default?: unknown;
}

export interface AskResultAction {
  label: string;
  href?: string;
  type?: 'link' | 'button';
}

export interface AskResult {
  answer: string;
  data?: unknown;
  actions?: AskResultAction[];
  suggestions?: string[];
}

export interface IntentDefinition {
  id: string;
  module: FeatureCode;
  title: string;
  description?: string;
  utterances: string[];
  slots?: SlotDefinition[];
  permission?: string;
  handler: (context: AskContext, slots: Record<string, unknown>) => Promise<AskResult>;
  responseTemplate?: string;
  followUps?: string[];
}
