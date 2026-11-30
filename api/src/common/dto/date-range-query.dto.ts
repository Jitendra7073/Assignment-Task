import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isFromBeforeOrEqualTo', async: false })
export class IsFromBeforeOrEqualToConstraint
  implements ValidatorConstraintInterface
{
  validate(_value: unknown, args: ValidationArguments): boolean {
    const obj = args.object as { from?: string; to?: string };
    if (!obj.from || !obj.to) return true;
    const fromTime = new Date(obj.from).getTime();
    const toTime = new Date(obj.to).getTime();
    if (Number.isNaN(fromTime) || Number.isNaN(toTime)) return false;
    return fromTime <= toTime;
  }

  defaultMessage(): string {
    return '"from" date must be before or equal to "to" date';
  }
}

export class DateRangeQueryDto {
  @ApiPropertyOptional({
    example: '2026-11-01',
    description: 'Start date (ISO 8601, e.g. YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString({}, { message: '"from" must be a valid ISO 8601 date string' })
  from?: string;

  @ApiPropertyOptional({
    example: '2026-11-30',
    description: 'End date (ISO 8601, e.g. YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString({}, { message: '"to" must be a valid ISO 8601 date string' })
  @Validate(IsFromBeforeOrEqualToConstraint)
  to?: string;
}
