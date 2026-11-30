import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto.js';
import type { AuthUser } from '../common/interfaces/auth-user.interface.js';
import { DashboardService } from './dashboard.service.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get KPI summary with % change vs previous period of equal length (Admin only)',
  })
  getSummary(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ) {
    return this.dashboardService.getSummary(
      user.hospitalId,
      query.from,
      query.to,
    );
  }

  @Get('patient-stats')
  @ApiOperation({
    summary: 'Get day-wise new vs old patients within date range',
  })
  getPatientStats(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ) {
    return this.dashboardService.getPatientStats(
      user.hospitalId,
      query.from,
      query.to,
    );
  }

  @Get('gender-split')
  @ApiOperation({ summary: 'Get male vs female patient percentage split' })
  getGenderSplit(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ) {
    return this.dashboardService.getGenderSplit(
      user.hospitalId,
      query.from,
      query.to,
    );
  }

  @Get('top-departments')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get appointment count and revenue per department (Admin only)',
  })
  getTopDepartments(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ) {
    return this.dashboardService.getTopDepartments(
      user.hospitalId,
      query.from,
      query.to,
    );
  }
}
