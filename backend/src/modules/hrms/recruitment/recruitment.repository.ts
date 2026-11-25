import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import {
  CreateApplicationDto,
  CreateJobDto,
  CreateScorecardDto,
  PublicApplyDto,
  QueryApplicationDto,
  QueryJobDto,
} from './dto';

@Injectable()
export class RecruitmentRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Jobs ---
  async createJob(companyId: string, dto: CreateJobDto) {
    return this.prisma.jobRequisition.create({
      data: {
        companyId,
        jobCode: dto.jobCode || `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
        title: dto.title,
        department: dto.department,
        designation: dto.designation,
        location: dto.location || 'Remote',
        workMode: dto.workMode || 'HYBRID',
        type: dto.type || 'Full Time',
        openings: dto.openings || 1,
        experienceMin: dto.experienceMin ?? 0,
        experienceMax: dto.experienceMax ?? 5,
        salaryMin: dto.salaryMin !== undefined ? new Prisma.Decimal(dto.salaryMin) : null,
        salaryMax: dto.salaryMax !== undefined ? new Prisma.Decimal(dto.salaryMax) : null,
        salaryCurrency: dto.salaryCurrency || 'INR',
        showSalary: dto.showSalary ?? true,
        skills: dto.skills || [],
        description: dto.description,
        responsibilities: dto.responsibilities,
        requirements: dto.requirements,
        benefits: dto.benefits,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: dto.status || 'PUBLISHED',
      },
    });
  }

  async listJobs(companyId: string, query: QueryJobDto) {
    const where: Prisma.JobRequisitionWhereInput = {
      companyId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.department ? { department: query.department } : {}),
    };

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.jobRequisition.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.jobRequisition.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findJobById(companyId: string, id: string) {
    return this.prisma.jobRequisition.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { magicLinks: true },
    });
  }

  async createMagicLink(companyId: string, jobId: string, source: string) {
    return this.prisma.jobMagicLink.create({
      data: {
        companyId,
        jobId,
        source,
      },
    });
  }

  // --- Applications ---
  async createApplication(companyId: string, dto: CreateApplicationDto) {
    return this.prisma.jobApplication.create({
      data: {
        companyId,
        jobId: dto.jobId,
        candidateName: dto.candidateName,
        email: dto.email,
        phone: dto.phone,
        resumeUrl: dto.resumeUrl,
        notes: dto.notes,
        stage: 'APPLIED',
      },
      include: { job: true },
    });
  }

  async listApplications(companyId: string, query: QueryApplicationDto) {
    const where: Prisma.JobApplicationWhereInput = {
      companyId,
      ...(query.jobId ? { jobId: query.jobId } : {}),
      ...(query.stage ? { stage: query.stage } : {}),
    };

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.jobApplication.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { job: true, scorecards: true },
      }),
      this.prisma.jobApplication.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findApplicationById(companyId: string, id: string) {
    return this.prisma.jobApplication.findFirst({
      where: { id, companyId },
      include: { job: true, scorecards: true },
    });
  }

  async updateStage(companyId: string, id: string, stage: string) {
    return this.prisma.jobApplication.updateMany({
      where: { id, companyId },
      data: { stage },
    });
  }

  async addScorecard(
    companyId: string,
    applicationId: string,
    dto: CreateScorecardDto,
    interviewerId?: string,
  ) {
    const avg = (dto.technicalRating + dto.cultureRating) / 2;

    const [scorecard] = await Promise.all([
      this.prisma.interviewScorecard.create({
        data: {
          companyId,
          applicationId,
          interviewerId,
          technicalRating: new Prisma.Decimal(dto.technicalRating),
          cultureRating: new Prisma.Decimal(dto.cultureRating),
          recommendation: dto.recommendation,
          notes: dto.notes,
        },
      }),
      this.prisma.jobApplication.updateMany({
        where: { id: applicationId, companyId },
        data: { scorecardRating: new Prisma.Decimal(avg) },
      }),
    ]);

    return scorecard;
  }

  // --- Public Careers Methods ---
  async listPublicJobs() {
    return this.prisma.jobRequisition.findMany({
      where: {
        status: 'PUBLISHED',
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        department: true,
        location: true,
        type: true,
        openings: true,
        description: true,
        createdAt: true,
      },
    });
  }

  async findPublicJobById(id: string) {
    return this.prisma.jobRequisition.findFirst({
      where: {
        id,
        status: 'PUBLISHED',
        deletedAt: null,
      },
      select: {
        id: true,
        companyId: true,
        jobCode: true,
        title: true,
        department: true,
        designation: true,
        location: true,
        workMode: true,
        type: true,
        openings: true,
        experienceMin: true,
        experienceMax: true,
        salaryMin: true,
        salaryMax: true,
        salaryCurrency: true,
        showSalary: true,
        skills: true,
        description: true,
        responsibilities: true,
        requirements: true,
        benefits: true,
        deadline: true,
        createdAt: true,
      },
    });
  }

  async createPublicApplication(job: { id: string; companyId: string }, dto: PublicApplyDto) {
    const attribution = dto.utmSource
      ? `Attribution: ${dto.utmSource}${dto.utmMedium ? ` / ${dto.utmMedium}` : ''}${dto.utmCampaign ? ` (${dto.utmCampaign})` : ''}`
      : undefined;

    const combinedNotes = [dto.notes, attribution].filter(Boolean).join('\n\n');

    return this.prisma.jobApplication.create({
      data: {
        companyId: job.companyId,
        jobId: job.id,
        candidateName: dto.candidateName,
        email: dto.email,
        phone: dto.phone,
        currentCity: dto.currentCity,
        currentCompany: dto.currentCompany,
        currentDesignation: dto.currentDesignation,
        experienceYears:
          dto.experienceYears !== undefined ? new Prisma.Decimal(dto.experienceYears) : null,
        currentCtc: dto.currentCtc !== undefined ? new Prisma.Decimal(dto.currentCtc) : null,
        expectedCtc: dto.expectedCtc !== undefined ? new Prisma.Decimal(dto.expectedCtc) : null,
        noticePeriod: dto.noticePeriod,
        skills: dto.skills || [],
        portfolioUrl: dto.portfolioUrl,
        linkedInUrl: dto.linkedInUrl,
        resumeFileName: dto.resumeFileName,
        resumeFileSize: dto.resumeFileSize,
        resumeUrl: dto.resumeUrl,
        coverLetter: dto.coverLetter,
        consentAccepted: dto.consentAccepted ?? true,
        notes: combinedNotes || null,
        stage: 'APPLIED',
      },
    });
  }
}
