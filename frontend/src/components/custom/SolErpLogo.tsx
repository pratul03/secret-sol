import * as React from 'react';
import { cn } from '@/lib/utils';

interface SolErpLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  boxed?: boolean;
  className?: string;
}

export function SolErpLogo({
  showWordmark = true,
  size = 'md',
  boxed = false,
  className,
}: SolErpLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'h-6 w-8' : size === 'lg' ? 'h-9 w-12' : 'h-7 w-9';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[22px]';

  const svgMark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 68"
      className={cn(boxed ? 'w-full h-full' : iconDimensions, 'shrink-0')}
      aria-hidden="true"
    >
      <path fill="#ff921e" d="M18 38A33 33 0 0 1 84 32Q51 30 18 38" />
      <path
        fill="#f14c24"
        d="M0 63Q8 39 84 36Q52 42 38 63M53 56Q65 39 100 39L97 56Z"
      />
    </svg>
  );

  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      {boxed ? (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-xl bg-[#302128] p-1.5 shadow-sm shrink-0',
            size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9',
          )}
        >
          {svgMark}
        </span>
      ) : (
        svgMark
      )}
      {showWordmark && (
        <span
          className={cn(
            'font-bold tracking-[-1.1px] text-foreground leading-none',
            textSize,
          )}
        >
          solERP
        </span>
      )}
    </span>
  );
}
