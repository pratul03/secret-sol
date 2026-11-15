import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CompanyId, CurrentUser, RequirePermission } from '@/core/common/decorators';
import {
  CreatePartyAddressDto,
  CreatePartyBankAccountDto,
  CreatePartyDto,
  QueryPartyDto,
  UpdatePartyDto,
} from './dto';
import { PartiesService } from './parties.service';

@ApiTags('ERP - Parties')
@ApiBearerAuth()
@Controller('api/v1/parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a customer or vendor party' })
  @RequirePermission('parties.create')
  async createParty(
    @CompanyId() companyId: string,
    @Body() dto: CreatePartyDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.createParty(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List parties with pagination and filtering' })
  @RequirePermission('parties.read')
  async listParties(@CompanyId() companyId: string, @Query() query: QueryPartyDto) {
    return this.partiesService.listParties(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get party profile by ID' })
  @RequirePermission('parties.read')
  async getPartyById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.partiesService.getPartyById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update party details' })
  @RequirePermission('parties.update')
  async updateParty(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePartyDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.updateParty(companyId, id, dto, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a party' })
  @RequirePermission('parties.delete')
  async deleteParty(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.deleteParty(companyId, id, actor);
  }

  // --- Addresses ---
  @Post(':id/addresses')
  @ApiOperation({ summary: 'Add an address to party' })
  @RequirePermission('parties.update')
  async addAddress(
    @CompanyId() companyId: string,
    @Param('id') partyId: string,
    @Body() dto: CreatePartyAddressDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.addAddress(companyId, partyId, dto, actor);
  }

  @Delete(':id/addresses/:addressId')
  @ApiOperation({ summary: 'Remove an address from party' })
  @RequirePermission('parties.update')
  async deleteAddress(
    @CompanyId() companyId: string,
    @Param('id') partyId: string,
    @Param('addressId') addressId: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.deleteAddress(companyId, partyId, addressId, actor);
  }

  // --- Bank Accounts ---
  @Post(':id/bank-accounts')
  @ApiOperation({ summary: 'Add a bank account to party' })
  @RequirePermission('parties.update')
  async addBankAccount(
    @CompanyId() companyId: string,
    @Param('id') partyId: string,
    @Body() dto: CreatePartyBankAccountDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.addBankAccount(companyId, partyId, dto, actor);
  }

  @Delete(':id/bank-accounts/:bankAccountId')
  @ApiOperation({ summary: 'Remove a bank account from party' })
  @RequirePermission('parties.update')
  async deleteBankAccount(
    @CompanyId() companyId: string,
    @Param('id') partyId: string,
    @Param('bankAccountId') bankAccountId: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.partiesService.deleteBankAccount(companyId, partyId, bankAccountId, actor);
  }
}
