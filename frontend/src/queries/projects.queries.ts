import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ProjectItem } from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const PROJECTS_KEYS = {
  projects: (params?: PaginationParams) => ['projects', params] as const,
  project: (id: string) => ['projects', id] as const,
};

export function useProjects(params?: PaginationParams) {
  return useQuery({
    queryKey: PROJECTS_KEYS.projects(params),
    queryFn: async () => {
      const res = await api.get<{ data: ProjectItem[]; total: number }>('/projects', {
        params,
      });
      return res.data;
    },
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<ProjectItem>) => {
      const res = await api.post<ProjectItem>('/projects', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
