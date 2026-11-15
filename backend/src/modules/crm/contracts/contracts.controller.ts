import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { ContractsService } from './contracts.service';
import { CreateContractDto, QueryContractDto, UpdateContractDto } from './dto';

@ApiTags('CRM - Contracts')
@ApiBearerAuth()
@RequireFeature(FEATURE.CRM_CONTRACTS)
@Controller('api/v1/crm/contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  @ApiOperation({ summary: 'Create customer contract / agreement' })
  @RequirePermission('crm.contracts.create')
  async createContract(
    @CompanyId() companyId: string,
    @Body() dto: CreateContractDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contractsService.createContract(companyId, dto, actor);
  }

  @Get()
  @ApiOperation({ summary: 'List contracts with filtering and pagination' })
  @RequirePermission('crm.contracts.read')
  async listContracts(@CompanyId() companyId: string, @Query() query: QueryContractDto) {
    return this.contractsService.listContracts(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contract details by ID' })
  @RequirePermission('crm.contracts.read')
  async getContractById(@CompanyId() companyId: string, @Param('id') id: string) {
    return this.contractsService.getContractById(companyId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update contract terms or metadata' })
  @RequirePermission('crm.contracts.update')
  async updateContract(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateContractDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contractsService.updateContract(companyId, id, dto, actor);
  }

  @Post(':id/activate')
  @ApiOperation({ summary: 'Activate a draft contract' })
  @RequirePermission('crm.contracts.update')
  async activateContract(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contractsService.activateContract(companyId, id, actor);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a contract' })
  @RequirePermission('crm.contracts.delete')
  async deleteContract(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.contractsService.deleteContract(companyId, id, actor);
  }
}
