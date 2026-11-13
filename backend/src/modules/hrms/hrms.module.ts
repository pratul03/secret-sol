import { Module } from '@nestjs/common';
import { AttendanceModule } from './attendance';
import { EmployeesModule } from './employees';
import { ExpensesModule } from './expenses';
import { LeaveModule } from './leave';
import { PayrollModule } from './payroll';
import { ShiftsModule } from './shifts';

@Module({
  imports: [
    EmployeesModule,
    AttendanceModule,
    LeaveModule,
    PayrollModule,
    ExpensesModule,
    ShiftsModule,
  ],
  exports: [
    EmployeesModule,
    AttendanceModule,
    LeaveModule,
    PayrollModule,
    ExpensesModule,
    ShiftsModule,
  ],
})
export class HrmsModule {}
