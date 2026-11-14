import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { ContactsService } from './contacts.service';
import { CreateCrmContactDto, QueryCrmContactDto, UpdateCrmContactDto } from './dto';

@ApiTags('CRM - Contacts')
@ApiBearerAuth()
@RequireFeature(FEATURE.CRM_LEADS)
@Controller('api/v1/crm/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a CRM contact' })
  @RequirePermission('crm.contacts.create')
  async createContact(
    @CompanyId() companyId: string,
    @Body() dto: CreateCrmContactDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contactsService.createContact(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List CRM contacts with pagination' })
  @RequirePermission('crm.contacts.read')
  async listContacts(@CompanyId() companyId: string, @Query() query: QueryCrmContactDto) {
    return this.contactsService.listContacts(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get CRM contact by ID' })
  @RequirePermission('crm.contacts.read')
  async getContactById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.contactsService.getContactById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update CRM contact' })
  @RequirePermission('crm.contacts.update')
  async updateContact(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateCrmContactDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contactsService.updateContact(companyId, id, dto, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete CRM contact' })
  @RequirePermission('crm.contacts.delete')
  async deleteContact(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contactsService.deleteContact(companyId, id, actor);
  }
}
