import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { AttendanceService } from './attendance.service';
import {
  CheckInDto,
  CheckOutDto,
  CreateRegularizationDto,
  QueryAttendanceDto,
  QueryRegularizationDto,
  RejectRegularizationDto,
} from './dto';

@ApiTags('HRMS - Attendance & Regularization')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_ATTENDANCE)
@Controller('api/v1/hrms/attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('check-in')
  @ApiOperation({ summary: 'Employee punch check-in' })
  @RequirePermission('hrms.attendance.checkin')
  async checkIn(
    @CompanyId() companyId: string,
    @Body() dto: CheckInDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.attendanceService.checkIn(companyId, dto, actor);
  }

  @Post('check-out')
  @ApiOperation({ summary: 'Employee punch check-out' })
  @RequirePermission('hrms.attendance.checkout')
  async checkOut(
    @CompanyId() companyId: string,
    @Body() dto: CheckOutDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.attendanceService.checkOut(companyId, dto, actor);
  }

  @Get('records')
  @ApiOperation({ summary: 'List attendance records with filtering and pagination' })
  @RequirePermission('hrms.attendance.read')
  async listAttendanceRecords(@CompanyId() companyId: string, @Query() query: QueryAttendanceDto) {
    return this.attendanceService.listAttendanceRecords(companyId, query);
  }

  @Post('regularize')
  @ApiOperation({ summary: 'Submit attendance regularization request' })
  @RequirePermission('hrms.attendance.regularize')
  async createRegularization(
    @CompanyId() companyId: string,
    @Body() dto: CreateRegularizationDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.attendanceService.createRegularization(companyId, dto, actor);
  }

  @Get('regularizations')
  @ApiOperation({ summary: 'List regularization requests' })
  @RequirePermission('hrms.attendance.read')
  async listRegularizations(
    @CompanyId() companyId: string,
    @Query() query: QueryRegularizationDto,
  ) {
    return this.attendanceService.listRegularizations(companyId, query);
  }

  @Post('regularizations/:id/approve')
  @ApiOperation({ summary: 'Approve attendance regularization' })
  @RequirePermission('hrms.attendance.approve')
  async approveRegularization(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.attendanceService.approveRegularization(companyId, id, actor);
  }

  @Post('regularizations/:id/reject')
  @ApiOperation({ summary: 'Reject attendance regularization' })
  @RequirePermission('hrms.attendance.approve')
  async rejectRegularization(
    @CompanyId() companyId: string,
    @Param('id') id: string,
    @Body() dto: RejectRegularizationDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.attendanceService.rejectRegularization(companyId, id, dto, actor);
  }
}
