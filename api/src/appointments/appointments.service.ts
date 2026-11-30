import { Injectable } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { resolveDateRange } from '../common/utils/date-range.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findLatest(
    hospitalId: string,
    params: {
      from?: string;
      to?: string;
      page: number;
      limit: number;
      status?: AppointmentStatus;
    },
  ) {
    const { fromDate, toDate } = resolveDateRange(params.from, params.to);
    const skip = (params.page - 1) * params.limit;

    const where = {
      hospitalId,
      scheduledAt: { gte: fromDate, lte: toDate },
      ...(params.status ? { status: params.status } : {}),
    };

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.findMany({
        where,
        orderBy: { scheduledAt: 'desc' },
        skip,
        take: params.limit,
        select: {
          id: true,
          sessionType: true,
          status: true,
          scheduledAt: true,
          patient: {
            select: {
              id: true,
              patientCode: true,
              name: true,
            },
          },
          doctor: {
            select: {
              id: true,
              name: true,
            },
          },
          department: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
        },
      }),
    ]);

    return {
      items: rows.map((r) => ({
        id: r.id,
        patientCode: r.patient.patientCode,
        patientName: r.patient.name,
        sessionType: r.sessionType,
        doctorName: r.doctor.name,
        departmentName: r.department.name,
        departmentColor: r.department.color,
        status: r.status,
        scheduledAt: r.scheduledAt.toISOString(),
      })),
      meta: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.max(1, Math.ceil(total / params.limit)),
      },
    };
  }
}
