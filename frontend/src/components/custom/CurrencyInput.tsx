import * as React from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: number | string;
  onChange?: (value: number) => void;
  currencySymbol?: string;
}

export const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(({ value, onChange, currencySymbol = '₹', className, disabled, ...props }, ref) => {
  const [displayValue, setDisplayValue] = React.useState<string>(() => {
    if (value === undefined || value === null || value === '') return '';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? '' : num.toLocaleString('en-IN');
  });

  React.useEffect(() => {
    if (value === undefined || value === null || value === '') {
      setDisplayValue('');
    } else {
      const num = typeof value === 'string' ? parseFloat(value) : value;
      if (!isNaN(num)) {
        setDisplayValue(num.toLocaleString('en-IN'));
      }
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^0-9.]/g, '');
    const parts = rawValue.split('.');
    const cleanValue =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : rawValue;

    if (cleanValue === '') {
      setDisplayValue('');
      onChange?.(0);
      return;
    }

    const num = parseFloat(cleanValue);
    if (!isNaN(num)) {
      setDisplayValue(cleanValue);
      onChange?.(num);
    }
  };

  const handleBlur = () => {
    if (displayValue) {
      const num = parseFloat(displayValue.replace(/,/g, ''));
      if (!isNaN(num)) {
        setDisplayValue(num.toLocaleString('en-IN', { maximumFractionDigits: 2 }));
      }
    }
  };

  return (
    <div className="relative flex items-center">
      <span className="absolute left-3 text-muted-foreground text-sm font-medium select-none">
        {currencySymbol}
      </span>
      <Input
        ref={ref}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        className={cn('pl-8 font-mono', className)}
        placeholder="0.00"
        {...props}
      />
    </div>
  );
});

CurrencyInput.displayName = 'CurrencyInput';
