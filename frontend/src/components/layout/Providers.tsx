'use client';

import * as React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { getQueryClient } from '@/lib/query-client';
import { CommandPalette } from '@/components/custom/CommandPalette';
import { useCurrentUser } from '@/queries/auth.queries';

function AuthHydrator({ children }: { children: React.ReactNode }) {
  useCurrentUser();
  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydrator>
        {children}
        <CommandPalette />
        <Toaster position="bottom-center" richColors closeButton />
      </AuthHydrator>
    </QueryClientProvider>
  );
}
