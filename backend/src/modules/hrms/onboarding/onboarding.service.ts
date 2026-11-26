import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCandidateDto, QueryCandidateDto } from './dto';
import { OnboardingRepository } from './onboarding.repository';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly repository: OnboardingRepository,
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async createCandidate(
    companyId: string,
    dto: CreateCandidateDto,
    actor?: { id?: string; email?: string },
  ) {
    const candidate = await this.repository.createCandidate(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'onboarding.candidate.created',
      entity: 'onboarding_candidate',
      entityId: candidate.id,
      after: { fullName: candidate.fullName, roleTitle: candidate.roleTitle },
    });

    return candidate;
  }

  async listCandidates(companyId: string, query: QueryCandidateDto) {
    return this.repository.listCandidates(companyId, query);
  }

  async getCandidateById(companyId: string, id: string) {
    const candidate = await this.repository.findCandidateById(companyId, id);
    if (!candidate) throw new NotFoundException(`Candidate ${id} not found`);
    return candidate;
  }

  async verifyDocs(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const candidate = await this.repository.findCandidateById(companyId, id);
    if (!candidate) throw new NotFoundException(`Candidate ${id} not found`);

    await this.repository.verifyAllDocs(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'onboarding.docs.verified',
      entity: 'onboarding_candidate',
      entityId: id,
    });

    return this.repository.findCandidateById(companyId, id);
  }

  async signOffer(companyId: string, id: string) {
    const candidate = await this.repository.findCandidateById(companyId, id);
    if (!candidate) throw new NotFoundException(`Candidate ${id} not found`);

    await this.repository.signOffer(companyId, id);
    return this.repository.findCandidateById(companyId, id);
  }

  async convertToEmployee(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const candidate = await this.repository.findCandidateById(companyId, id);
    if (!candidate) throw new NotFoundException(`Candidate ${id} not found`);
    if (candidate.stage === 'CONVERTED') {
      throw new BadRequestException('Candidate has already been converted to an employee');
    }

    const parts = candidate.fullName.trim().split(' ');
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ') || 'Staff';
    const employeeCode = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    // Create the employee record in database
    const employee = await this.prisma.employee.create({
      data: {
        companyId,
        firstName,
        lastName,
        email: candidate.email,
        phone: candidate.phone,
        employeeCode,
        joiningDate: candidate.joiningDate,
        status: 'ACTIVE',
      },
    });

    await this.repository.markConverted(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'onboarding.candidate.converted_to_employee',
      entity: 'employee',
      entityId: employee.id,
      after: { employeeCode, email: employee.email },
    });

    return { candidateId: id, employee };
  }
}
