import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CompanyId,
  CurrentUser,
  RequireFeature,
  RequirePermission,
} from '@/core/common/decorators';
import { FEATURE } from '@/core/common/constants';
import { CreateHolidayDto, CreateWorkShiftDto, QueryHolidayDto } from './dto';
import { ShiftsService } from './shifts.service';

@ApiTags('HRMS - Shifts & Holidays')
@ApiBearerAuth()
@RequireFeature(FEATURE.HR_ATTENDANCE)
@Controller('api/v1/hrms')
export class ShiftsController {
  constructor(private readonly shiftsService: ShiftsService) {}

  @Post('holidays')
  @ApiOperation({ summary: 'Add a new company holiday' })
  @RequirePermission('hrms.holidays.create')
  async createHoliday(
    @CompanyId() companyId: string,
    @Body() dto: CreateHolidayDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.shiftsService.createHoliday(companyId, dto, actor);
  }

  @Get('holidays')
  @ApiOperation({ summary: 'List company holidays' })
  @RequirePermission('hrms.holidays.read')
  async listHolidays(@CompanyId() companyId: string, @Query() query: QueryHolidayDto) {
    return this.shiftsService.listHolidays(companyId, query);
  }

  @Post('shifts')
  @ApiOperation({ summary: 'Create a work shift policy' })
  @RequirePermission('hrms.shifts.create')
  async createWorkShift(
    @CompanyId() companyId: string,
    @Body() dto: CreateWorkShiftDto,
    @CurrentUser() actor: { id?: string; email?: string },
  ) {
    return this.shiftsService.createWorkShift(companyId, dto, actor);
  }

  @Get('shifts')
  @ApiOperation({ summary: 'List all company work shifts' })
  @RequirePermission('hrms.shifts.read')
  async listWorkShifts(@CompanyId() companyId: string) {
    return this.shiftsService.listWorkShifts(companyId);
  }
}
