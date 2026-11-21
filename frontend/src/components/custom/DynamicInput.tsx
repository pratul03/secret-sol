'use client';

import * as React from 'react';
import {
  Eye,
  EyeOff,
  X,
  Loader2,
  Search,
  Percent,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CurrencyInput } from './CurrencyInput';
import { CustomDateCalendar } from './CustomDateCalendar';
import { CustomTimePicker } from './CustomTimePicker';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { FileUploadField } from './FileUploadField';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/formatters';

export type DynamicInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search'
  | 'currency'
  | 'percentage'
  | 'date'
  | 'time'
  | 'select'
  | 'textarea'
  | 'tags'
  | 'file'
  | 'switch'
  | 'checkbox';

export interface DynamicInputProps {
  type?: DynamicInputType;
  label?: string;
  name?: string;
  id?: string;
  value?: unknown;
  onChange?: (value: any) => void;
  placeholder?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  isLoading?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  leftIcon?: React.ElementType;
  rightIcon?: React.ElementType;
  className?: string;
  inputClassName?: string;
  // Numeric constraints
  min?: number;
  max?: number;
  step?: number;
  // Text constraints
  maxLength?: number;
  rows?: number;
  // Select options
  options?: DropdownOption[];
  // File upload options
  folder?: string;
  accept?: string;
}

export const DynamicInput = React.forwardRef<HTMLInputElement, DynamicInputProps>(
  (
    {
      type = 'text',
      label,
      name,
      id,
      value,
      onChange,
      placeholder,
      description,
      error,
      required = false,
      disabled = false,
      readOnly = false,
      clearable = false,
      isLoading = false,
      prefix,
      suffix,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      className,
      inputClassName,
      min,
      max,
      step,
      maxLength,
      rows = 3,
      options = [],
      folder,
      accept,
    },
    ref
  ) => {
    const inputId = id || name || React.useId();
    const [showPassword, setShowPassword] = React.useState(false);
    const [tagInput, setTagInput] = React.useState('');

    // Handle tags input (array of strings)
    const tags = Array.isArray(value) ? (value as string[]) : [];

    const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
        e.preventDefault();
        const trimmed = tagInput.trim().replace(/^,|,$/g, '');
        if (trimmed && !tags.includes(trimmed)) {
          onChange?.([...tags, trimmed]);
        }
        setTagInput('');
      } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
        onChange?.(tags.slice(0, -1));
      }
    };

    const handleRemoveTag = (tagToRemove: string) => {
      onChange?.(tags.filter((t) => t !== tagToRemove));
    };

    // Render Read-Only View Mode
    if (readOnly) {
      let displayValue = '-';
      if (value !== undefined && value !== null && value !== '') {
        if (type === 'currency') displayValue = formatCurrency(value as number);
        else if (type === 'date') displayValue = formatDate(value as string);
        else if (type === 'switch' || type === 'checkbox')
          displayValue = value ? 'Yes' : 'No';
        else if (type === 'select') {
          const opt = options.find((o) => o.value === value);
          displayValue = opt?.label || String(value);
        } else if (type === 'tags' && Array.isArray(value)) {
          return (
            <div className={cn('flex flex-col gap-1.5', className)}>
              {label && (
                <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
              )}
              <div className="flex flex-wrap gap-1.5 py-1">
                {value.length === 0 ? (
                  <span className="text-xs text-muted-foreground">-</span>
                ) : (
                  value.map((t, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {t}
                    </Badge>
                  ))
                )}
              </div>
            </div>
          );
        } else {
          displayValue = String(value);
        }
      }

      return (
        <div className={cn('flex flex-col gap-1', className)}>
          {label && (
            <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
          )}
          <p className="text-sm font-medium text-foreground py-1">{displayValue}</p>
        </div>
      );
    }

    // Render Input Element based on type
    const renderControl = () => {
      switch (type) {
        case 'currency':
          return (
            <CurrencyInput
              id={inputId}
              value={value as number | string}
              onChange={(val) => onChange?.(val)}
              disabled={disabled}
              placeholder={placeholder}
              className={cn(error && 'border-destructive', inputClassName)}
            />
          );

        case 'percentage':
          return (
            <div className="relative flex items-center">
              <Input
                ref={ref}
                id={inputId}
                type="number"
                min={min ?? 0}
                max={max ?? 100}
                step={step ?? 0.1}
                value={value !== undefined && value !== null ? String(value) : ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                  onChange?.(val);
                }}
                disabled={disabled}
                placeholder={placeholder || '0.00'}
                className={cn('pr-8 font-mono', error && 'border-destructive', inputClassName)}
              />
              <span className="absolute right-3 text-muted-foreground text-sm font-medium pointer-events-none">
                <Percent className="h-3.5 w-3.5" />
              </span>
            </div>
          );

        case 'date':
          return (
            <CustomDateCalendar
              value={value ? new Date(value as string) : undefined}
              onChange={(d) => {
                if (d instanceof Date) {
                  onChange?.(d.toISOString());
                } else {
                  onChange?.(undefined);
                }
              }}
              placeholder={placeholder}
              className={cn(error && 'border-destructive', inputClassName)}
            />
          );

        case 'time':
          return (
            <CustomTimePicker
              value={(value as string) || ''}
              onChange={(t) => onChange?.(t)}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(error && 'border-destructive', inputClassName)}
            />
          );

        case 'select':
          return (
            <CustomDropdown
              options={options}
              value={(value as string) || ''}
              onChange={(val) => onChange?.(val)}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(error && 'border-destructive', inputClassName)}
            />
          );

        case 'file':
          return (
            <FileUploadField
              value={value as string}
              onChange={(fileKey, downloadUrl) => onChange?.(fileKey || downloadUrl)}
              folder={folder}
              accept={accept}
              disabled={disabled}
              className={inputClassName}
            />
          );

        case 'textarea':
          return (
            <textarea
              id={inputId}
              rows={rows}
              value={(value as string) || ''}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={disabled}
              placeholder={placeholder}
              className={cn(
                'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                error && 'border-destructive focus-visible:ring-destructive',
                inputClassName
              )}
            />
          );

        case 'tags':
          return (
            <div
              className={cn(
                'flex flex-wrap items-center gap-1.5 p-2 rounded-md border border-input bg-transparent min-h-[42px] focus-within:ring-1 focus-within:ring-ring focus-within:border-ring transition-colors',
                error && 'border-destructive focus-within:ring-destructive',
                disabled && 'opacity-50 cursor-not-allowed',
                inputClassName
              )}
            >
              {tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="gap-1 pl-2 pr-1 py-0.5 text-xs font-normal"
                >
                  <span>{tag}</span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="rounded-full hover:bg-muted text-muted-foreground hover:text-foreground p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </Badge>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                disabled={disabled}
                placeholder={tags.length === 0 ? placeholder || 'Type and press Enter...' : ''}
                className="flex-1 bg-transparent border-0 outline-none text-sm min-w-[120px] placeholder:text-muted-foreground"
              />
            </div>
          );

        case 'switch':
          return (
            <div className="flex items-center gap-2 pt-1">
              <Switch
                id={inputId}
                checked={Boolean(value)}
                onCheckedChange={(checked) => onChange?.(checked)}
                disabled={disabled}
              />
              {placeholder && (
                <span className="text-xs text-muted-foreground select-none">
                  {placeholder}
                </span>
              )}
            </div>
          );

        case 'checkbox':
          return (
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id={inputId}
                checked={Boolean(value)}
                onCheckedChange={(checked) => onChange?.(checked)}
                disabled={disabled}
              />
              {placeholder && (
                <span className="text-xs text-muted-foreground select-none">
                  {placeholder}
                </span>
              )}
            </div>
          );

        default: {
          // Standard inputs: text, email, password, number, search, tel, url
          const isPassword = type === 'password';
          const isSearch = type === 'search';
          const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

          const hasLeftElement = LeftIcon || isSearch || prefix;
          const hasRightElement = RightIcon || isPassword || clearable || isLoading || suffix;

          return (
            <div className="relative flex items-center">
              {/* Left element / icon */}
              {hasLeftElement && (
                <div className="absolute left-3 flex items-center pointer-events-none text-muted-foreground">
                  {LeftIcon && <LeftIcon className="h-4 w-4" />}
                  {isSearch && !LeftIcon && <Search className="h-4 w-4" />}
                  {prefix && <span className="text-xs font-medium">{prefix}</span>}
                </div>
              )}

              <Input
                ref={ref}
                id={inputId}
                type={inputType}
                value={value !== undefined && value !== null ? String(value) : ''}
                onChange={(e) => {
                  if (type === 'number') {
                    const num = e.target.value === '' ? undefined : parseFloat(e.target.value);
                    onChange?.(num);
                  } else {
                    onChange?.(e.target.value);
                  }
                }}
                disabled={disabled}
                placeholder={placeholder}
                min={min}
                max={max}
                step={step}
                maxLength={maxLength}
                className={cn(
                  'h-10 text-sm transition-colors',
                  hasLeftElement && 'pl-9',
                  hasRightElement && 'pr-10',
                  isPassword && 'font-mono',
                  error && 'border-destructive focus-visible:ring-destructive',
                  inputClassName
                )}
              />

              {/* Right element / action buttons */}
              {hasRightElement && (
                <div className="absolute right-3 flex items-center gap-1.5 text-muted-foreground">
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}

                  {clearable && Boolean(value) && !disabled && !isLoading && (
                    <button
                      type="button"
                      onClick={() => onChange?.('')}
                      className="p-0.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {isPassword && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  )}

                  {RightIcon && !isPassword && !clearable && !isLoading && (
                    <RightIcon className="h-4 w-4 pointer-events-none" />
                  )}

                  {suffix && <span className="text-xs font-medium select-none">{suffix}</span>}
                </div>
              )}
            </div>
          );
        }
      }
    };

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', className)}>
        {/* Label & Description header */}
        {label && (
          <div className="flex items-center justify-between">
            <Label
              htmlFor={inputId}
              className="text-xs font-semibold text-foreground flex items-center gap-1 select-none"
            >
              {label}
              {required && <span className="text-destructive">*</span>}
            </Label>
            {maxLength && typeof value === 'string' && (
              <span className="text-[10px] text-muted-foreground">
                {value.length} / {maxLength}
              </span>
            )}
          </div>
        )}

        {/* Input Control */}
        {renderControl()}

        {/* Description or Error text */}
        {error ? (
          <span className="text-xs text-destructive mt-0.5 font-medium">{error}</span>
        ) : description ? (
          <span className="text-[11px] text-muted-foreground">{description}</span>
        ) : null}
      </div>
    );
  }
);

DynamicInput.displayName = 'DynamicInput';
