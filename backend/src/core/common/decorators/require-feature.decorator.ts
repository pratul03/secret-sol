import { SetMetadata } from '@nestjs/common';

export const FEATURE_KEY = 'featureCode';

/**
 * Declare the feature code required to access this route.
 * Accepts either the numeric code (e.g. 401) or a FeatureDefinition object (e.g. FEATURE.SALES).
 * The feature must be in FEATURE_CODES env and enabled in FeatureSetting.
 */
export const RequireFeature = (feature: number | { code: number }) =>
  SetMetadata(FEATURE_KEY, typeof feature === 'number' ? feature : feature.code);
