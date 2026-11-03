import { registerAs } from '@nestjs/config';
import { FEATURE, validateFeatureDeps } from '@/core/common/constants/feature.constants';

export const featureConfig = registerAs('features', () => {
  const raw = process.env['FEATURE_CODES'] ?? '100';
  const codes = raw
    .split(',')
    .map((c) => parseInt(c.trim(), 10))
    .filter((n) => !isNaN(n));

  const enabledSet = new Set<number>(codes);

  // Validate that all feature deps are satisfied
  validateFeatureDeps(codes);

  // Build a map of feature key -> enabled
  const enabledKeys = new Set<string>();
  for (const code of codes) {
    const feature = Object.values(FEATURE).find((f) => f.code === code);
    if (feature) {
      enabledKeys.add(feature.key);
    }
  }

  return {
    enabledCodes: enabledSet,
    enabledKeys,
  };
});

export type FeatureConfig = ReturnType<typeof featureConfig>;
