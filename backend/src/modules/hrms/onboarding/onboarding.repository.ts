import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateCandidateDto, QueryCandidateDto } from './dto';

@Injectable()
export class OnboardingRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  async createCandidate(companyId: string, dto: CreateCandidateDto) {
    return this.prisma.onboardingCandidate.create({
      data: {
        companyId,
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        roleTitle: dto.roleTitle,
        department: dto.department,
        joiningDate: new Date(dto.joiningDate),
        stage: 'INVITE_SENT',
        documents: {
          create: [
            {
              companyId,
              name: 'Government ID (Aadhaar / Passport)',
              type: 'GOVT_ID',
              status: 'PENDING',
            },
            { companyId, name: 'PAN Card Copy', type: 'PAN', status: 'PENDING' },
            {
              companyId,
              name: 'Highest Degree Educational Certificate',
              type: 'DEGREE',
              status: 'PENDING',
            },
            {
              companyId,
              name: 'Previous Employer Relieving Letter',
              type: 'RELIEVING',
              status: 'PENDING',
            },
          ],
        },
        offers: dto.ctc
          ? {
              create: [
                {
                  companyId,
                  ctc: new Prisma.Decimal(dto.ctc),
                  joiningDate: new Date(dto.joiningDate),
                  status: 'SENT',
                },
              ],
            }
          : undefined,
      },
      include: { documents: true, offers: true },
    });
  }

  async listCandidates(companyId: string, query: QueryCandidateDto) {
    const where: Prisma.OnboardingCandidateWhereInput = {
      companyId,
      ...(query.stage ? { stage: query.stage } : {}),
    };

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.onboardingCandidate.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { documents: true, offers: true },
      }),
      this.prisma.onboardingCandidate.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findCandidateById(companyId: string, id: string) {
    return this.prisma.onboardingCandidate.findFirst({
      where: { id, companyId },
      include: { documents: true, offers: true },
    });
  }

  async verifyAllDocs(companyId: string, candidateId: string) {
    await this.prisma.candidateDocument.updateMany({
      where: { candidateId, companyId },
      data: { status: 'VERIFIED', verifiedAt: new Date() },
    });

    return this.prisma.onboardingCandidate.updateMany({
      where: { id: candidateId, companyId },
      data: { stage: 'DOCS_VERIFIED' },
    });
  }

  async signOffer(companyId: string, candidateId: string) {
    await this.prisma.candidateOffer.updateMany({
      where: { candidateId, companyId },
      data: { status: 'SIGNED', signedAt: new Date() },
    });

    return this.prisma.onboardingCandidate.updateMany({
      where: { id: candidateId, companyId },
      data: { stage: 'OFFER_SIGNED' },
    });
  }

  async markConverted(companyId: string, candidateId: string) {
    return this.prisma.onboardingCandidate.updateMany({
      where: { id: candidateId, companyId },
      data: { stage: 'CONVERTED', convertedAt: new Date() },
    });
  }
}
