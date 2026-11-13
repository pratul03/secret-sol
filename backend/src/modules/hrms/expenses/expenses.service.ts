import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { EventBusService, GenericDomainEvent } from '@/core/events';
import {
  CreateExpenseCategoryDto,
  CreateExpenseClaimDto,
  QueryExpenseClaimDto,
  RejectExpenseClaimDto,
} from './dto';
import { ExpensesRepository } from './expenses.repository';

@Injectable()
export class ExpensesService {
  constructor(
    private readonly repository: ExpensesRepository,
    private readonly auditService: AuditService,
    private readonly eventBus: EventBusService,
  ) {}

  // --- Categories ---
  async createCategory(
    companyId: string,
    dto: CreateExpenseCategoryDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findCategoryByCode(companyId, dto.code);
    if (existing) {
      throw new ConflictException(`Expense category with code "${dto.code}" already exists`);
    }

    const category = await this.repository.createCategory(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.expense_category.created',
      entity: 'expense_category',
      entityId: category.id,
      after: { code: category.code, name: category.name },
    });

    return category;
  }

  async listCategories(companyId: string) {
    return this.repository.listCategories(companyId);
  }

  // --- Claims ---
  async createClaim(
    companyId: string,
    dto: CreateExpenseClaimDto,
    actor?: { id?: string; email?: string },
  ) {
    const existing = await this.repository.findClaimByNumber(companyId, dto.claimNumber);
    if (existing) {
      throw new ConflictException(`Expense claim "${dto.claimNumber}" already exists`);
    }

    const category = await this.repository.findCategoryById(companyId, dto.categoryId);
    if (!category) {
      throw new NotFoundException(`Expense category ${dto.categoryId} not found`);
    }

    if (category.maxLimit && dto.amount > Number(category.maxLimit)) {
      throw new BadRequestException(
        `Claim amount (₹${dto.amount}) exceeds category maximum limit (₹${category.maxLimit})`,
      );
    }

    const claim = await this.repository.createClaim(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.expense_claim.submitted',
      entity: 'expense_claim',
      entityId: claim.id,
      after: {
        claimNumber: claim.claimNumber,
        employeeId: claim.employeeId,
        amount: claim.amount,
      },
    });

    this.eventBus.emitLocal(
      new GenericDomainEvent({
        eventType: 'hrms.expense_claim.submitted',
        companyId,
        aggregateId: claim.id,
        aggregateType: 'expense_claim',
        payload: { claimNumber: claim.claimNumber, amount: Number(claim.amount) },
      }),
    );

    return claim;
  }

  async getClaimById(companyId: string, id: string) {
    const claim = await this.repository.findClaimById(companyId, id);
    if (!claim) {
      throw new NotFoundException(`Expense claim ${id} not found`);
    }
    return claim;
  }

  async listClaims(companyId: string, query: QueryExpenseClaimDto) {
    return this.repository.listClaims(companyId, query);
  }

  async approveClaim(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const claim = await this.getClaimById(companyId, id);
    if (claim.status !== 'SUBMITTED') {
      throw new BadRequestException(`Cannot approve claim in status ${claim.status}`);
    }

    await this.repository.updateClaimStatus(companyId, id, {
      status: 'APPROVED',
      approvedBy: actor?.id,
      approvedAt: new Date(),
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.expense_claim.approved',
      entity: 'expense_claim',
      entityId: id,
      after: { status: 'APPROVED' },
    });

    return { message: 'Expense claim approved successfully' };
  }

  async rejectClaim(
    companyId: string,
    id: string,
    dto: RejectExpenseClaimDto,
    actor?: { id?: string; email?: string },
  ) {
    const claim = await this.getClaimById(companyId, id);
    if (claim.status !== 'SUBMITTED') {
      throw new BadRequestException(`Cannot reject claim in status ${claim.status}`);
    }

    await this.repository.updateClaimStatus(companyId, id, {
      status: 'REJECTED',
      rejectionReason: dto.rejectionReason,
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.expense_claim.rejected',
      entity: 'expense_claim',
      entityId: id,
      after: { status: 'REJECTED', rejectionReason: dto.rejectionReason },
    });

    return { message: 'Expense claim rejected' };
  }

  async markAsPaid(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const claim = await this.getClaimById(companyId, id);
    if (claim.status !== 'APPROVED') {
      throw new BadRequestException(`Only approved claims can be marked as paid`);
    }

    await this.repository.updateClaimStatus(companyId, id, {
      status: 'PAID',
      paidAt: new Date(),
    });

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'hrms.expense_claim.paid',
      entity: 'expense_claim',
      entityId: id,
      after: { status: 'PAID' },
    });

    return { message: 'Expense claim marked as reimbursed / paid' };
  }
}
