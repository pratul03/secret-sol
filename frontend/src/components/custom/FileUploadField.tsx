'use client';

import * as React from 'react';
import { UploadCloud, File, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatBytes } from '@/lib/formatters';
import { uploadFileDirectToS3 } from '@/queries/storage.queries';

interface FileUploadFieldProps {
  value?: string; // File URL or fileKey
  onChange?: (fileKey: string, downloadUrl?: string) => void;
  folder?: string;
  accept?: string;
  maxSizeBytes?: number; // Default 10MB
  disabled?: boolean;
  className?: string;
  label?: string;
}

export function FileUploadField({
  value,
  onChange,
  folder = 'documents',
  accept,
  maxSizeBytes = 10 * 1024 * 1024,
  disabled = false,
  className,
  label = 'Upload File',
}: FileUploadFieldProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [fileDetails, setFileDetails] = React.useState<{
    name: string;
    size: number;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (file.size > maxSizeBytes) {
      setError(`File size exceeds limit (${formatBytes(maxSizeBytes)})`);
      return;
    }

    setError(null);
    setIsUploading(true);
    setProgress(20);
    setFileDetails({ name: file.name, size: file.size });

    try {
      setProgress(50);
      const res = await uploadFileDirectToS3(file, folder);
      setProgress(100);
      onChange?.(res.fileKey, res.downloadUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed. Please check network or file format.';
      setError(msg);
      setFileDetails(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    if (e.dataTransfer.files?.[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.('');
    setFileDetails(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn('space-y-1.5', className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        disabled={disabled || isUploading}
        onChange={(e) => {
          if (e.target.files?.[0]) {
            handleUpload(e.target.files[0]);
          }
        }}
      />

      {value ? (
        <div className="flex items-center justify-between p-3 border border-border rounded-lg bg-card">
          <div className="flex items-center gap-2.5 truncate">
            <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium truncate">
                {fileDetails?.name || value.split('/').pop() || 'Uploaded File'}
              </span>
              {fileDetails?.size && (
                <span className="text-xs text-muted-foreground">
                  {formatBytes(fileDetails.size)}
                </span>
              )}
            </div>
          </div>
          {!disabled && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={handleClear}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors text-center',
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 bg-card hover:bg-accent/40',
            disabled && 'opacity-60 cursor-not-allowed'
          )}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-7 w-7 text-primary animate-spin" />
              <p className="text-xs text-muted-foreground">
                Uploading... {progress}%
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <UploadCloud className="h-8 w-8 text-muted-foreground mb-1" />
              <span className="text-xs font-semibold">{label}</span>
              <p className="text-[11px] text-muted-foreground">
                Drag and drop or browse (Max {formatBytes(maxSizeBytes)})
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-destructive mt-1">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
