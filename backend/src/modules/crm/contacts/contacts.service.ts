import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '@/core/audit/audit.service';
import { buildPaginatedResponse } from '@/core/common/utils';
import { ContactsRepository } from './contacts.repository';
import { CreateCrmContactDto, QueryCrmContactDto, UpdateCrmContactDto } from './dto';

@Injectable()
export class ContactsService {
  constructor(
    private readonly repository: ContactsRepository,
    private readonly auditService: AuditService,
  ) {}

  async createContact(
    companyId: string,
    dto: CreateCrmContactDto,
    actor?: { id?: string; email?: string },
  ) {
    const contact = await this.repository.createContact(companyId, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contact.created',
      entity: 'crm_contact',
      entityId: contact.id,
      after: {
        name: `${contact.firstName} ${contact.lastName || ''}`.trim(),
        email: contact.email,
      },
    });

    return contact;
  }

  async getContactById(companyId: string, id: string) {
    const contact = await this.repository.findContactById(companyId, id);
    if (!contact) throw new NotFoundException(`Contact ${id} not found`);
    return contact;
  }

  async listContacts(companyId: string, query: QueryCrmContactDto) {
    const { total, data } = await this.repository.listContacts(companyId, query);
    return buildPaginatedResponse(data, total, query.page, query.pageSize);
  }

  async updateContact(
    companyId: string,
    id: string,
    dto: UpdateCrmContactDto,
    actor?: { id?: string; email?: string },
  ) {
    await this.getContactById(companyId, id);
    const updated = await this.repository.updateContact(companyId, id, dto);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contact.updated',
      entity: 'crm_contact',
      entityId: id,
      after: {
        name: `${updated.firstName} ${updated.lastName || ''}`.trim(),
        email: updated.email,
      },
    });

    return updated;
  }

  async deleteContact(companyId: string, id: string, actor?: { id?: string; email?: string }) {
    const contact = await this.getContactById(companyId, id);
    await this.repository.softDeleteContact(companyId, id);

    await this.auditService.log({
      companyId,
      actorId: actor?.id,
      actorEmail: actor?.email,
      action: 'crm.contact.deleted',
      entity: 'crm_contact',
      entityId: id,
      before: { name: `${contact.firstName} ${contact.lastName || ''}`.trim() },
    });

    return { success: true, message: `Contact ${contact.firstName} removed` };
  }
}
