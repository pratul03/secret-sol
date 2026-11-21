import { registerAs } from '@nestjs/config';
import { FEATURE, validateFeatureDeps } from '@/core/common/constants/feature.constants';

export const ALL_FEATURE_CODES = [
  100, 201, 202, 203, 204, 205, 206, 301, 302, 303, 401, 402, 501, 601, 701, 801, 851, 860, 900,
  910, 911, 912,
];

export const featureConfig = registerAs('features', () => {
  const raw = process.env['FEATURE_CODES'] || ALL_FEATURE_CODES.join(',');
  const enableAll =
    process.env['ENABLE_ALL_FEATURES'] !== 'false' ||
    raw.trim() === '*' ||
    raw.toLowerCase() === 'all';

  const codes = enableAll
    ? ALL_FEATURE_CODES
    : raw
        .split(',')
        .map((c) => parseInt(c.trim(), 10))
        .filter((n) => !isNaN(n));

  const enabledSet = new Set<number>(codes);

  // Validate that all feature deps are satisfied
  if (!enableAll) {
    validateFeatureDeps(codes);
  }

  // Build a map of feature key -> enabled
  const enabledKeys = new Set<string>();
  for (const code of codes) {
    const feature = Object.values(FEATURE).find((f) => f.code === code);
    if (feature) {
      enabledKeys.add(feature.key);
    }
  }

  return {
    raw,
    enabledCodes: enabledSet,
    enabledKeys,
    enableAll,
  };
});

export type FeatureConfig = ReturnType<typeof featureConfig>;
