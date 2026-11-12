import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import {
  CreateLeaveRequestDto,
  CreateLeaveTypeDto,
  QueryLeaveBalanceDto,
  QueryLeaveRequestDto,
  RejectLeaveRequestDto,
  UpdateLeaveTypeDto,
} from './dto';
import { LeaveService } from './leave.service';

@ApiTags('HRMS - Leave Management')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_LEAVE)
@Controller('api/v1/hrms/leave')
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  // --- Leave Types ---
  @Post('types')
  @ApiOperation({ summary: 'Create a leave type configuration' })
  @RequirePermission('hrms.leave.types.manage')
  async createLeaveType(@CompanyId() companyId: string, @Body() dto: CreateLeaveTypeDto) {
    return this.leaveService.createLeaveType(companyId, dto);
  }

  @Get('types')
  @ApiOperation({ summary: 'List all leave types' })
  @RequirePermission('hrms.leave.read')
  async listLeaveTypes(@CompanyId() companyId: string) {
    return this.leaveService.listLeaveTypes(companyId);
  }

  @Patch('types/:id')
  @ApiOperation({ summary: 'Update a leave type' })
  @RequirePermission('hrms.leave.types.manage')
  async updateLeaveType(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: UpdateLeaveTypeDto,
  ) {
    return this.leaveService.updateLeaveType(companyId, id, dto);
  }

  // --- Leave Balances ---
  @Get('balances')
  @ApiOperation({ summary: 'List employee leave balances' })
  @RequirePermission('hrms.leave.read')
  async listLeaveBalances(@CompanyId() companyId: string, @Query() query: QueryLeaveBalanceDto) {
    return this.leaveService.listLeaveBalances(companyId, query);
  }

  // --- Leave Requests ---
  @Post('requests')
  @ApiOperation({ summary: 'Submit a new leave application' })
  @RequirePermission('hrms.leave.apply')
  async createLeaveRequest(
    @CompanyId() companyId: string,
    @Body() dto: CreateLeaveRequestDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leaveService.createLeaveRequest(companyId, dto, actor);
  }

  @Get('requests')
  @ApiOperation({ summary: 'List leave applications with pagination' })
  @RequirePermission('hrms.leave.read')
  async listLeaveRequests(@CompanyId() companyId: string, @Query() query: QueryLeaveRequestDto) {
    return this.leaveService.listLeaveRequests(companyId, query);
  }

  @Post('requests/:id/approve')
  @ApiOperation({ summary: 'Approve leave application' })
  @RequirePermission('hrms.leave.approve')
  async approveLeaveRequest(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leaveService.approveLeaveRequest(companyId, id, actor);
  }

  @Post('requests/:id/reject')
  @ApiOperation({ summary: 'Reject leave application' })
  @RequirePermission('hrms.leave.approve')
  async rejectLeaveRequest(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: RejectLeaveRequestDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.leaveService.rejectLeaveRequest(companyId, id, dto, actor);
  }
}
