import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import {
  CreateApplicationDto,
  CreateJobDto,
  CreateScorecardDto,
  PublicApplyDto,
  QueryApplicationDto,
  QueryJobDto,
  UpdateStageDto,
} from './dto';
import { RecruitmentRepository } from './recruitment.repository';

@Injectable()
export class RecruitmentService {
  constructor(
    private readonly repository: RecruitmentRepository,
    private readonly auditService: AuditService,
  ) {}

  // --- Jobs ---
  async createJob(companyId: string, dto: CreateJobDto, actor?: { id?: string; email?: string }) {
    const job = await this.repository.createJob(companyId, dto);

    // Auto-generate default magic syndication links
    await Promise.all([
      this.repository.createMagicLink(companyId, job.id, 'LINKEDIN'),
      this.repository.createMagicLink(companyId, job.id, 'NAUKRI'),
      this.repository.createMagicLink(companyId, job.id, 'INDEED'),
      this.repository.createMagicLink(companyId, job.id, 'DIRECT'),
    ]);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'recruitment.job.created',
      entity: 'job_requisition',
      entityId: job.id,
      after: { title: job.title, department: job.department },
    });

    return this.repository.findJobById(companyId, job.id);
  }

  async listJobs(companyId: string, query: QueryJobDto) {
    return this.repository.listJobs(companyId, query);
  }

  async getJobById(companyId: string, id: string) {
    const job = await this.repository.findJobById(companyId, id);
    if (!job) throw new NotFoundException(`Job requisition ${id} not found`);
    return job;
  }

  // --- Applications ---
  async createApplication(companyId: string, dto: CreateApplicationDto) {
    const job = await this.repository.findJobById(companyId, dto.jobId);
    if (!job) throw new NotFoundException(`Job requisition ${dto.jobId} not found`);

    return this.repository.createApplication(companyId, dto);
  }

  async listApplications(companyId: string, query: QueryApplicationDto) {
    return this.repository.listApplications(companyId, query);
  }

  async updateStage(
    companyId: string,
    id: string,
    dto: UpdateStageDto,
    actor?: { id?: string; email?: string },
  ) {
    const application = await this.repository.findApplicationById(companyId, id);
    if (!application) throw new NotFoundException(`Job application ${id} not found`);

    await this.repository.updateStage(companyId, id, dto.stage);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'recruitment.application.stage_updated',
      entity: 'job_application',
      entityId: id,
      before: { stage: application.stage },
      after: { stage: dto.stage },
    });

    return this.repository.findApplicationById(companyId, id);
  }

  async addScorecard(
    companyId: string,
    id: string,
    dto: CreateScorecardDto,
    actor?: { id?: string; email?: string },
  ) {
    const application = await this.repository.findApplicationById(companyId, id);
    if (!application) throw new NotFoundException(`Job application ${id} not found`);

    return this.repository.addScorecard(companyId, id, dto, actor?.id);
  }

  // --- Public Careers Methods ---
  async listPublicJobs() {
    return this.repository.listPublicJobs();
  }

  async getPublicJobById(id: string) {
    const job = await this.repository.findPublicJobById(id);
    if (!job) {
      throw new NotFoundException(`Job requisition ${id} is not currently available or published`);
    }
    return job;
  }

  async submitPublicApplication(id: string, dto: PublicApplyDto) {
    const job = await this.repository.findPublicJobById(id);
    if (!job) {
      throw new NotFoundException(
        `Job requisition ${id} is not currently available or accepting applications`,
      );
    }

    const application = await this.repository.createPublicApplication(job, dto);

    await this.auditService.log({
      companyId: job.companyId,
      action: 'recruitment.application.public_submitted',
      entity: 'job_application',
      entityId: application.id,
      after: {
        candidateName: dto.candidateName,
        email: dto.email,
        jobId: id,
        utmSource: dto.utmSource,
      },
    });

    return application;
  }
}
