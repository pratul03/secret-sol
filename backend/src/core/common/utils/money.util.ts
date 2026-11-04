import Decimal from 'decimal.js';

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export function toDecimal(value: string | number | Decimal): Decimal {
  return new Decimal(value);
}

export function addMoney(a: Decimal | string | number, b: Decimal | string | number): Decimal {
  return new Decimal(a).plus(new Decimal(b));
}

export function subtractMoney(a: Decimal | string | number, b: Decimal | string | number): Decimal {
  return new Decimal(a).minus(new Decimal(b));
}

export function multiplyMoney(
  amount: Decimal | string | number,
  factor: Decimal | string | number,
): Decimal {
  return new Decimal(amount).times(new Decimal(factor));
}

export function divideMoney(
  amount: Decimal | string | number,
  divisor: Decimal | string | number,
): Decimal {
  return new Decimal(amount).dividedBy(new Decimal(divisor));
}

export function roundMoney(amount: Decimal | string | number, places = 2): Decimal {
  return new Decimal(amount).toDecimalPlaces(places, Decimal.ROUND_HALF_UP);
}

/**
 * Format a money amount in Indian number system (e.g., 1,23,456.78)
 */
export function formatINR(amount: Decimal | string | number, currency = 'INR'): string {
  const num = new Decimal(amount).toNumber();
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function isPositive(amount: Decimal | string | number): boolean {
  return new Decimal(amount).gt(0);
}

export function isZero(amount: Decimal | string | number): boolean {
  return new Decimal(amount).isZero();
}
