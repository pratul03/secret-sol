import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  JobRequisitionItem,
  JobApplicationItem,
  OnboardingCandidateItem,
  PerformanceReviewItem,
  OffboardingExitItem,
} from '@/types/modules.types';
import { PaginationParams } from '@/types/common.types';

export const TALENT_KEYS = {
  jobs: (params?: PaginationParams) => ['hrms', 'recruitment', 'jobs', params] as const,
  job: (id: string) => ['hrms', 'recruitment', 'jobs', id] as const,
  publicJobs: () => ['hrms', 'recruitment', 'public', 'jobs'] as const,
  publicJob: (id: string) => ['hrms', 'recruitment', 'public', 'jobs', id] as const,
  applications: (params?: PaginationParams & { jobId?: string; stage?: string }) =>
    ['hrms', 'recruitment', 'applications', params] as const,
  candidates: (params?: PaginationParams & { stage?: string }) =>
    ['hrms', 'onboarding', 'candidates', params] as const,
  candidate: (id: string) => ['hrms', 'onboarding', 'candidates', id] as const,
  cycles: () => ['hrms', 'performance', 'cycles'] as const,
  reviews: (params?: PaginationParams & { cycleId?: string; employeeId?: string }) =>
    ['hrms', 'performance', 'reviews', params] as const,
  probations: () => ['hrms', 'performance', 'probations'] as const,
  exits: (params?: PaginationParams & { status?: string }) =>
    ['hrms', 'offboarding', 'exits', params] as const,
  alumni: () => ['hrms', 'offboarding', 'alumni'] as const,
};

// ==========================================
// 1. Recruitment & ATS
// ==========================================

export function useJobRequisitions(params?: PaginationParams) {
  return useQuery({
    queryKey: TALENT_KEYS.jobs(params),
    queryFn: async () => {
      const res = await api.get<{ data: JobRequisitionItem[]; total: number }>(
        '/hrms/recruitment/jobs',
        { params }
      );
      return res.data;
    },
  });
}

export function useJobRequisition(id: string) {
  return useQuery({
    queryKey: TALENT_KEYS.job(id),
    queryFn: async () => {
      const res = await api.get<JobRequisitionItem>(`/hrms/recruitment/jobs/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function usePublicJobs() {
  return useQuery({
    queryKey: TALENT_KEYS.publicJobs(),
    queryFn: async () => {
      const res = await api.get<JobRequisitionItem[]>('/hrms/recruitment/public/jobs');
      return res.data;
    },
  });
}

export function usePublicJob(id: string) {
  return useQuery({
    queryKey: TALENT_KEYS.publicJob(id),
    queryFn: async () => {
      const res = await api.get<JobRequisitionItem>(`/hrms/recruitment/public/jobs/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export interface PublicApplicationPayload {
  candidateName: string;
  email: string;
  phone?: string;
  currentCity?: string;
  currentCompany?: string;
  currentDesignation?: string;
  experienceYears?: number;
  currentCtc?: number;
  expectedCtc?: number;
  noticePeriod?: string;
  skills?: string[];
  portfolioUrl?: string;
  linkedInUrl?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  resumeFileSize?: number;
  coverLetter?: string;
  consentAccepted?: boolean;
  notes?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export function useSubmitPublicApplication() {
  return useMutation({
    mutationFn: async ({
      jobId,
      data,
    }: {
      jobId: string;
      data: PublicApplicationPayload;
    }) => {
      const res = await api.post(`/hrms/recruitment/public/jobs/${jobId}/apply`, data);
      return res.data;
    },
  });
}


export function useCreateJobRequisition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<JobRequisitionItem>) => {
      const res = await api.post<JobRequisitionItem>('/hrms/recruitment/jobs', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'recruitment', 'jobs'] });
    },
  });
}

export function useJobApplications(params?: PaginationParams & { jobId?: string; stage?: string }) {
  return useQuery({
    queryKey: TALENT_KEYS.applications(params),
    queryFn: async () => {
      const res = await api.get<{ data: JobApplicationItem[]; total: number }>(
        '/hrms/recruitment/applications',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateJobApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<JobApplicationItem>) => {
      const res = await api.post<JobApplicationItem>('/hrms/recruitment/applications', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'recruitment', 'applications'] });
    },
  });
}

export function useUpdateApplicationStage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const res = await api.patch(`/hrms/recruitment/applications/${id}/stage`, { stage });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'recruitment', 'applications'] });
    },
  });
}

export function useAddInterviewScorecard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      scorecard,
    }: {
      id: string;
      scorecard: {
        technicalRating: number;
        cultureRating: number;
        recommendation: string;
        notes?: string;
      };
    }) => {
      const res = await api.post(`/hrms/recruitment/applications/${id}/scorecards`, scorecard);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'recruitment', 'applications'] });
    },
  });
}

// ==========================================
// 2. Candidate Onboarding
// ==========================================

export function useOnboardingCandidates(params?: PaginationParams & { stage?: string }) {
  return useQuery({
    queryKey: TALENT_KEYS.candidates(params),
    queryFn: async () => {
      const res = await api.get<{ data: OnboardingCandidateItem[]; total: number }>(
        '/hrms/onboarding/candidates',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateOnboardingCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<OnboardingCandidateItem>) => {
      const res = await api.post<OnboardingCandidateItem>('/hrms/onboarding/candidates', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'onboarding', 'candidates'] });
    },
  });
}

export function useVerifyCandidateDocs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/onboarding/candidates/${id}/verify-docs`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'onboarding', 'candidates'] });
    },
  });
}

export function useSignCandidateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/onboarding/candidates/${id}/sign-offer`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'onboarding', 'candidates'] });
    },
  });
}

export function useConvertCandidateToEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/onboarding/candidates/${id}/convert-to-employee`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'onboarding', 'candidates'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

// ==========================================
// 3. Performance Management (PMS)
// ==========================================

export function usePerformanceCycles() {
  return useQuery({
    queryKey: TALENT_KEYS.cycles(),
    queryFn: async () => {
      const res = await api.get<any[]>('/hrms/performance/cycles');
      return res.data;
    },
  });
}

export function useCreatePerformanceCycle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name: string; startDate: string; endDate: string }) => {
      const res = await api.post('/hrms/performance/cycles', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TALENT_KEYS.cycles() });
    },
  });
}

export function usePerformanceReviews(params?: PaginationParams & { cycleId?: string; employeeId?: string }) {
  return useQuery({
    queryKey: TALENT_KEYS.reviews(params),
    queryFn: async () => {
      const res = await api.get<{ data: PerformanceReviewItem[]; total: number }>(
        '/hrms/performance/reviews',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreatePerformanceReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { cycleId: string; employeeId: string; selfRating?: number }) => {
      const res = await api.post('/hrms/performance/reviews', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'performance', 'reviews'] });
    },
  });
}

export function useUpdatePerformanceReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { managerRating?: number; finalRating?: number; comments?: string; status?: string };
    }) => {
      const res = await api.patch(`/hrms/performance/reviews/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'performance', 'reviews'] });
    },
  });
}

export function useProbationReviews() {
  return useQuery({
    queryKey: TALENT_KEYS.probations(),
    queryFn: async () => {
      const res = await api.get<any[]>('/hrms/performance/probation');
      return res.data;
    },
  });
}

export function useUpdateProbationReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { status: 'IN_REVIEW' | 'CONFIRMED' | 'EXTENDED'; managerComments?: string };
    }) => {
      const res = await api.patch(`/hrms/performance/probation/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TALENT_KEYS.probations() });
    },
  });
}

// ==========================================
// 4. Offboarding & Alumni
// ==========================================

export function useOffboardingExits(params?: PaginationParams & { status?: string }) {
  return useQuery({
    queryKey: TALENT_KEYS.exits(params),
    queryFn: async () => {
      const res = await api.get<{ data: OffboardingExitItem[]; total: number }>(
        '/hrms/offboarding/exits',
        { params }
      );
      return res.data;
    },
  });
}

export function useCreateOffboardingExit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { employeeId: string; lastWorkingDay: string; reason: string; notes?: string }) => {
      const res = await api.post('/hrms/offboarding/exits', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'offboarding', 'exits'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

export function useUpdateExitClearance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      clearances,
    }: {
      id: string;
      clearances: {
        itClearance?: boolean;
        financeClearance?: boolean;
        managerClearance?: boolean;
        hrClearance?: boolean;
        notes?: string;
      };
    }) => {
      const res = await api.patch(`/hrms/offboarding/exits/${id}/clearance`, clearances);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'offboarding', 'exits'] });
    },
  });
}

export function useFinalizeExit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/hrms/offboarding/exits/${id}/finalize`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrms', 'offboarding', 'exits'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'offboarding', 'alumni'] });
      queryClient.invalidateQueries({ queryKey: ['hrms', 'employees'] });
    },
  });
}

export function useAlumniProfiles() {
  return useQuery({
    queryKey: TALENT_KEYS.alumni(),
    queryFn: async () => {
      const res = await api.get<any[]>('/hrms/offboarding/alumni');
      return res.data;
    },
  });
}
