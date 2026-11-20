import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

export interface AskAiResponse {
  answer: string;
  suggestedActions?: Array<{ label: string; action: string; payload?: unknown }>;
  dataPoints?: Record<string, unknown>;
  confidence?: number;
}

export function useAskAi() {
  return useMutation({
    mutationFn: async ({
      query,
      context,
    }: {
      query: string;
      context?: Record<string, unknown>;
    }) => {
      const res = await api.post<AskAiResponse>('/ask', { query, context });
      return res.data;
    },
  });
}
