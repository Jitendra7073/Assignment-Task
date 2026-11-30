import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto.js';
import type { AuthUser } from '../common/interfaces/auth-user.interface.js';
import { DoctorsService } from './doctors.service.js';

@ApiTags('Doctors')
@ApiBearerAuth()
@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get doctor list with department and availability',
  })
  findAll(
    @CurrentUser() user: AuthUser,
    @Query() query: DateRangeQueryDto,
  ) {
    return this.doctorsService.findAll(user.hospitalId, query.from, query.to);
  }
}
