'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { CustomDateCalendar } from './CustomDateCalendar';
import { CustomTimePicker } from './CustomTimePicker';
import { CurrencyInput } from './CurrencyInput';
import { FileUploadField } from './FileUploadField';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency } from '@/lib/formatters';

export type FormFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'phone'
  | 'textarea'
  | 'select'
  | 'date'
  | 'time'
  | 'currency'
  | 'file'
  | 'switch'
  | 'checkbox';

export interface FormFieldDef {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  options?: DropdownOption[]; // For select
  colSpan?: 1 | 2 | 3 | 4; // Grid span out of 12 or 4
  folder?: string; // For file
  min?: number;
  max?: number;
  step?: number;
  rows?: number; // For textarea
  validate?: (value: unknown, allValues: Record<string, unknown>) => string | undefined;
}

export interface FormSectionDef {
  id: string;
  title?: string;
  description?: string;
  fields: FormFieldDef[];
}

export interface DynamicModularFormProps {
  sections: FormSectionDef[];
  initialValues?: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => void | Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  isReadOnly?: boolean;
  className?: string;
  variant?: 'card' | 'plain';
}

const EMPTY_INITIAL_VALUES: Record<string, unknown> = {};

export function DynamicModularForm({
  sections,
  initialValues = EMPTY_INITIAL_VALUES,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Save Changes',
  cancelLabel = 'Cancel',
  isReadOnly = false,
  className,
  variant = 'plain',
}: DynamicModularFormProps) {
  const [values, setValues] = React.useState<Record<string, unknown>>(() => initialValues || {});
  const prevInitialValuesRef = React.useRef(initialValues);

  React.useEffect(() => {
    if (initialValues && initialValues !== prevInitialValuesRef.current) {
      prevInitialValuesRef.current = initialValues;
      setValues(initialValues);
    }
  }, [initialValues]);

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});

  const handleFieldChange = (name: string, val: unknown) => {
    setValues((prev) => ({ ...prev, [name]: val }));
    if (touched[name]) {
      // Clear error on change if valid
      validateSingleField(name, val);
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateSingleField(name, values[name]);
  };

  const validateSingleField = (name: string, val: unknown) => {
    let fieldDef: FormFieldDef | undefined;
    for (const sec of sections) {
      fieldDef = sec.fields.find((f) => f.name === name);
      if (fieldDef) break;
    }

    if (!fieldDef) return;

    let err: string | undefined;
    if (fieldDef.required && (val === undefined || val === null || val === '')) {
      err = `${fieldDef.label} is required`;
    } else if (fieldDef.validate) {
      err = fieldDef.validate(val, values);
    }

    setErrors((prev) => {
      const copy = { ...prev };
      if (err) {
        copy[name] = err;
      } else {
        delete copy[name];
      }
      return copy;
    });
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    const newTouched: Record<string, boolean> = {};

    sections.forEach((sec) => {
      sec.fields.forEach((field) => {
        newTouched[field.name] = true;
        const val = values[field.name];
        if (field.required && (val === undefined || val === null || val === '')) {
          newErrors[field.name] = `${field.label} is required`;
        } else if (field.validate) {
          const customErr = field.validate(val, values);
          if (customErr) newErrors[field.name] = customErr;
        }
      });
    });

    setTouched(newTouched);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || isLoading) return;

    if (!validateAll()) {
      return;
    }

    await onSubmit(values);
  };

  const renderFieldInput = (field: FormFieldDef) => {
    const val = values[field.name];
    const error = touched[field.name] ? errors[field.name] : undefined;
    const disabled = field.disabled || isLoading;

    if (isReadOnly) {
      let displayVal = '-';
      if (val !== undefined && val !== null && val !== '') {
        if (field.type === 'currency') displayVal = formatCurrency(val as number);
        else if (field.type === 'date') displayVal = formatDate(val as string);
        else if (field.type === 'switch' || field.type === 'checkbox')
          displayVal = val ? 'Yes' : 'No';
        else if (field.type === 'select') {
          const opt = field.options?.find((o) => o.value === val);
          displayVal = opt?.label || String(val);
        } else {
          displayVal = String(val);
        }
      }

      return (
        <div className="py-1">
          <p className="text-sm font-medium text-foreground">{displayVal}</p>
        </div>
      );
    }

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            value={(val as string) || ''}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            disabled={disabled}
            rows={field.rows || 3}
            placeholder={field.placeholder}
            className={cn(
              'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-destructive focus-visible:ring-destructive'
            )}
          />
        );

      case 'select':
        return (
          <CustomDropdown
            options={field.options || []}
            value={(val as string) || ''}
            onChange={(selected) => handleFieldChange(field.name, selected)}
            placeholder={field.placeholder}
            disabled={disabled}
          />
        );

      case 'date':
        return (
          <CustomDateCalendar
            value={val ? (new Date(val as string)) : undefined}
            onChange={(d) => {
              if (d instanceof Date) {
                handleFieldChange(field.name, d.toISOString());
              } else {
                handleFieldChange(field.name, undefined);
              }
            }}
            placeholder={field.placeholder}
            disabled={disabled}
          />
        );

      case 'time':
        return (
          <CustomTimePicker
            value={(val as string) || ''}
            onChange={(t) => handleFieldChange(field.name, t)}
            placeholder={field.placeholder}
            disabled={disabled}
          />
        );

      case 'currency':
        return (
          <CurrencyInput
            value={val as number}
            onChange={(amount) => handleFieldChange(field.name, amount)}
            disabled={disabled}
            placeholder={field.placeholder}
          />
        );

      case 'file':
        return (
          <FileUploadField
            value={val as string}
            onChange={(fileKey) => handleFieldChange(field.name, fileKey)}
            folder={field.folder}
            disabled={disabled}
          />
        );

      case 'switch':
        return (
          <div className="flex items-center gap-2 pt-1">
            <Switch
              checked={Boolean(val)}
              onCheckedChange={(checked) => handleFieldChange(field.name, checked)}
              disabled={disabled}
            />
            {field.placeholder && (
              <span className="text-xs text-muted-foreground">
                {field.placeholder}
              </span>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div className="flex items-center gap-2 pt-1">
            <Checkbox
              checked={Boolean(val)}
              onCheckedChange={(checked) => handleFieldChange(field.name, checked)}
              disabled={disabled}
            />
            {field.placeholder && (
              <span className="text-xs text-muted-foreground">
                {field.placeholder}
              </span>
            )}
          </div>
        );

      case 'number':
        return (
          <Input
            type="number"
            value={val !== undefined && val !== null ? String(val) : ''}
            onChange={(e) => {
              const num = e.target.value === '' ? undefined : parseFloat(e.target.value);
              handleFieldChange(field.name, num);
            }}
            onBlur={() => handleBlur(field.name)}
            disabled={disabled}
            min={field.min}
            max={field.max}
            step={field.step}
            placeholder={field.placeholder}
            className={cn(error && 'border-destructive')}
          />
        );

      default: // text, email, password, phone
        return (
          <Input
            type={field.type}
            value={(val as string) || ''}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            disabled={disabled}
            placeholder={field.placeholder}
            className={cn(error && 'border-destructive')}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      {sections.map((section) => {
        const isPlain = variant === 'plain' || sections.length === 1;

        if (isPlain) {
          return (
            <div key={section.id} className="space-y-3">
              {sections.length > 1 && section.title && (
                <div className="border-b border-border/60 pb-1.5 mb-2">
                  <h3 className="text-xs font-semibold text-foreground">{section.title}</h3>
                  {section.description && (
                    <p className="text-[11px] text-muted-foreground">{section.description}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.fields.map((field) => {
                  const error = touched[field.name] ? errors[field.name] : undefined;
                  const isFullWidth = field.colSpan === 2 || field.type === 'textarea';

                  return (
                    <div
                      key={field.name}
                      className={cn(
                        'flex flex-col gap-1',
                        isFullWidth && 'sm:col-span-2'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor={field.name}
                          className="text-[11px] font-semibold text-foreground flex items-center gap-0.5"
                        >
                          {field.label}
                          {field.required && !isReadOnly && (
                            <span className="text-destructive">*</span>
                          )}
                        </Label>
                        {field.description && !isReadOnly && (
                          <span className="text-[10px] text-muted-foreground">
                            {field.description}
                          </span>
                        )}
                      </div>

                      {renderFieldInput(field)}

                      {error && (
                        <span className="text-[11px] text-destructive font-medium mt-0.5">
                          {error}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        return (
          <Card key={section.id} className="bg-card">
            {(section.title || section.description) && (
              <CardHeader className="pb-3">
                {section.title && <CardTitle className="text-base">{section.title}</CardTitle>}
                {section.description && (
                  <CardDescription className="text-xs">{section.description}</CardDescription>
                )}
              </CardHeader>
            )}

            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {section.fields.map((field) => {
                const error = touched[field.name] ? errors[field.name] : undefined;
                const isFullWidth = field.colSpan === 2 || field.type === 'textarea';

                return (
                  <div
                    key={field.name}
                    className={cn(
                      'flex flex-col gap-1',
                      isFullWidth && 'md:col-span-2'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor={field.name}
                        className="text-[11px] font-semibold text-foreground flex items-center gap-0.5"
                      >
                        {field.label}
                        {field.required && !isReadOnly && (
                          <span className="text-destructive">*</span>
                        )}
                      </Label>
                      {field.description && !isReadOnly && (
                        <span className="text-[10px] text-muted-foreground">
                          {field.description}
                        </span>
                      )}
                    </div>

                    {renderFieldInput(field)}

                    {error && (
                      <span className="text-[11px] text-destructive font-medium mt-0.5">
                        {error}
                      </span>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}

      {!isReadOnly && (
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isLoading}
              className="h-8 px-3 rounded-lg text-xs"
            >
              {cancelLabel}
            </Button>
          )}

          <Button
            type="submit"
            size="sm"
            disabled={isLoading}
            className="h-8 px-4 rounded-lg text-xs font-semibold min-w-[100px]"
          >
            {isLoading && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}
