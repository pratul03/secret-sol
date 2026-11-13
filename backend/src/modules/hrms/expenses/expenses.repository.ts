import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { BaseRepository } from '@/core/common/base';
import { PrismaService } from '@/core/prisma/prisma.service';
import { CreateExpenseCategoryDto, CreateExpenseClaimDto, QueryExpenseClaimDto } from './dto';

@Injectable()
export class ExpensesRepository extends BaseRepository {
  constructor(prisma: PrismaService) {
    super(prisma);
  }

  // --- Categories ---
  async createCategory(companyId: string, dto: CreateExpenseCategoryDto) {
    return this.prisma.expenseCategory.create({
      data: {
        companyId,
        name: dto.name,
        code: dto.code,
        description: dto.description,
        maxLimit: dto.maxLimit !== undefined ? new Prisma.Decimal(dto.maxLimit) : null,
      },
    });
  }

  async listCategories(companyId: string) {
    return this.prisma.expenseCategory.findMany({
      where: { companyId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async findCategoryById(companyId: string, id: string) {
    return this.prisma.expenseCategory.findFirst({
      where: { id, companyId },
    });
  }

  async findCategoryByCode(companyId: string, code: string) {
    return this.prisma.expenseCategory.findFirst({
      where: { code, companyId },
    });
  }

  // --- Claims ---
  async createClaim(companyId: string, dto: CreateExpenseClaimDto) {
    return this.prisma.expenseClaim.create({
      data: {
        companyId,
        claimNumber: dto.claimNumber,
        employeeId: dto.employeeId,
        categoryId: dto.categoryId,
        amount: new Prisma.Decimal(dto.amount),
        claimDate: new Date(dto.claimDate),
        receiptUrl: dto.receiptUrl,
        notes: dto.notes,
        status: 'SUBMITTED',
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        category: true,
      },
    });
  }

  async findClaimById(companyId: string, id: string) {
    return this.prisma.expenseClaim.findFirst({
      where: { id, companyId },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        category: true,
      },
    });
  }

  async findClaimByNumber(companyId: string, claimNumber: string) {
    return this.prisma.expenseClaim.findFirst({
      where: { claimNumber, companyId },
    });
  }

  async listClaims(companyId: string, query: QueryExpenseClaimDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ExpenseClaimWhereInput = {
      companyId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.employeeId ? { employeeId: query.employeeId } : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.fromDate || query.toDate
        ? {
            claimDate: {
              ...(query.fromDate ? { gte: new Date(query.fromDate) } : {}),
              ...(query.toDate ? { lte: new Date(query.toDate) } : {}),
            },
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      this.prisma.expenseClaim.count({ where }),
      this.prisma.expenseClaim.findMany({
        where,
        skip,
        take: limit,
        orderBy: { claimDate: 'desc' },
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
            },
          },
          category: true,
        },
      }),
    ]);

    return { total, data, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateClaimStatus(
    companyId: string,
    id: string,
    data: {
      status: string;
      approvedBy?: string;
      approvedAt?: Date;
      rejectionReason?: string;
      paidAt?: Date;
    },
  ) {
    return this.prisma.expenseClaim.updateMany({
      where: { id, companyId },
      data,
    });
  }
}
