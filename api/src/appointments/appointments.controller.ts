import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/interfaces/auth-user.interface.js';
import { AppointmentsService } from './appointments.service.js';
import { GetAppointmentsQueryDto } from './dto/get-appointments-query.dto.js';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get latest appointments (paginated, date-filtered, optional status filter)',
  })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query() query: GetAppointmentsQueryDto,
  ) {
    return this.appointmentsService.findLatest(user.hospitalId, {
      from: query.from,
      to: query.to,
      page: query.page,
      limit: query.limit,
      status: query.status,
    });
  }
}
