import { Injectable } from '@nestjs/common';
import { resolveDateRange } from '../common/utils/date-range.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(hospitalId: string, from?: string, to?: string) {
    const { fromDate, toDate } = resolveDateRange(from, to);

    const doctors = await this.prisma.doctor.findMany({
      where: { hospitalId },
      orderBy: [{ isAvailable: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        isAvailable: true,
        avatarUrl: true,
        department: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        _count: {
          select: {
            appointments: {
              where: {
                hospitalId,
                scheduledAt: { gte: fromDate, lte: toDate },
              },
            },
          },
        },
      },
    });

    return {
      items: doctors.map((d) => ({
        id: d.id,
        name: d.name,
        isAvailable: d.isAvailable,
        avatarUrl: d.avatarUrl,
        department: d.department.name,
        departmentColor: d.department.color,
        appointmentCount: d._count.appointments,
      })),
    };
  }
}
