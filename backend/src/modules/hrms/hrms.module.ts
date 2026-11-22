import { Module } from '@nestjs/common';
import { AttendanceModule } from './attendance';
import { EmployeesModule } from './employees';
import { ExpensesModule } from './expenses';
import { LeaveModule } from './leave';
import { OffboardingModule } from './offboarding';
import { OnboardingModule } from './onboarding';
import { PayrollModule } from './payroll';
import { PerformanceModule } from './performance';
import { RecruitmentModule } from './recruitment';
import { ShiftsModule } from './shifts';

@Module({
  imports: [
    EmployeesModule,
    AttendanceModule,
    LeaveModule,
    PayrollModule,
    ExpensesModule,
    ShiftsModule,
    RecruitmentModule,
    OnboardingModule,
    PerformanceModule,
    OffboardingModule,
  ],
  exports: [
    EmployeesModule,
    AttendanceModule,
    LeaveModule,
    PayrollModule,
    ExpensesModule,
    ShiftsModule,
    RecruitmentModule,
    OnboardingModule,
    PerformanceModule,
    OffboardingModule,
  ],
})
export class HrmsModule {}
