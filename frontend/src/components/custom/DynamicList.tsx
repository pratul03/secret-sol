'use client';

import * as React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface DynamicListItem {
  id: string;
  [key: string]: unknown;
}

interface DynamicListProps<T extends DynamicListItem> {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (
    item: T,
    index: number,
    updateItem: (updated: Partial<T>) => void
  ) => React.ReactNode;
  createNewItem: () => T;
  title?: string;
  description?: string;
  addButtonLabel?: string;
  maxItems?: number;
  minItems?: number;
  allowReorder?: boolean;
  allowDuplicate?: boolean;
  className?: string;
  emptyMessage?: string;
}

export function DynamicList<T extends DynamicListItem>({
  items = [],
  onChange,
  renderItem,
  createNewItem,
  title,
  description,
  addButtonLabel = 'Add Item',
  maxItems = 100,
  minItems = 0,
  allowReorder = true,
  allowDuplicate = true,
  className,
  emptyMessage = 'No items added yet. Click below to add your first item.',
}: DynamicListProps<T>) {
  const handleAdd = () => {
    if (items.length >= maxItems) return;
    const newItem = createNewItem();
    onChange([...items, newItem]);
  };

  const handleRemove = (index: number) => {
    if (items.length <= minItems) return;
    const updated = items.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleDuplicate = (index: number) => {
    if (items.length >= maxItems) return;
    const original = items[index];
    const duplicated: T = {
      ...original,
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };
    const updated = [...items];
    updated.splice(index + 1, 0, duplicated);
    onChange(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === items.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    onChange(updated);
  };

  const updateItem = (index: number, updatedFields: Partial<T>) => {
    const updated = [...items];
    updated[index] = { ...updated[index], ...updatedFields };
    onChange(updated);
  };

  return (
    <div className={cn('space-y-3', className)}>
      {(title || description) && (
        <div className="flex flex-col gap-0.5">
          {title && <h4 className="text-sm font-semibold">{title}</h4>}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-dashed border-border rounded-lg p-6 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <Card
              key={item.id || index}
              className="p-3 relative group transition-all hover:border-primary/40 bg-card"
            >
              <div className="flex items-start gap-3">
                <span className="text-xs font-semibold text-muted-foreground select-none w-5 pt-2">
                  #{index + 1}
                </span>

                <div className="flex-1 min-w-0">
                  {renderItem(item, index, (patch) => updateItem(index, patch))}
                </div>

                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0 pt-1">
                  {allowReorder && (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === items.length - 1}
                        onClick={() => handleMove(index, 'down')}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}

                  {allowDuplicate && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleDuplicate(index)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={items.length <= minItems}
                    onClick={() => handleRemove(index)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {items.length < maxItems && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAdd}
          className="w-full border-dashed gap-1 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          {addButtonLabel}
        </Button>
      )}
    </div>
  );
}
