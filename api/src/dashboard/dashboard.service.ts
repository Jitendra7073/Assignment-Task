import { Injectable } from '@nestjs/common';
import { Gender, TransactionStatus } from '@prisma/client';
import {
  formatUtcDateKey,
  resolveDateRange,
} from '../common/utils/date-range.util.js';
import { calculatePercentageChange } from '../common/utils/percentage.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

interface RawPatientStatRow {
  day: Date;
  new_patients: number;
  old_patients: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(hospitalId: string, from?: string, to?: string) {
    const { fromDate, toDate, prevFromDate, prevToDate } = resolveDateRange(
      from,
      to,
    );

    const [
      currPatientGroups,
      prevPatientGroups,
      currAppointments,
      prevAppointments,
      currDoctorGroups,
      prevDoctorGroups,
      currTxAgg,
      prevTxAgg,
    ] = await Promise.all([
      this.prisma.appointment.groupBy({
        by: ['patientId'],
        where: { hospitalId, scheduledAt: { gte: fromDate, lte: toDate } },
      }),
      this.prisma.appointment.groupBy({
        by: ['patientId'],
        where: {
          hospitalId,
          scheduledAt: { gte: prevFromDate, lte: prevToDate },
        },
      }),
      this.prisma.appointment.count({
        where: { hospitalId, scheduledAt: { gte: fromDate, lte: toDate } },
      }),
      this.prisma.appointment.count({
        where: {
          hospitalId,
          scheduledAt: { gte: prevFromDate, lte: prevToDate },
        },
      }),
      this.prisma.appointment.groupBy({
        by: ['doctorId'],
        where: { hospitalId, scheduledAt: { gte: fromDate, lte: toDate } },
      }),
      this.prisma.appointment.groupBy({
        by: ['doctorId'],
        where: {
          hospitalId,
          scheduledAt: { gte: prevFromDate, lte: prevToDate },
        },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: {
          hospitalId,
          status: TransactionStatus.PAID,
          createdAt: { gte: fromDate, lte: toDate },
        },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: {
          hospitalId,
          status: TransactionStatus.PAID,
          createdAt: { gte: prevFromDate, lte: prevToDate },
        },
      }),
    ]);

    const currPatients = currPatientGroups.length;
    const prevPatients = prevPatientGroups.length;
    const currDoctors = currDoctorGroups.length;
    const prevDoctors = prevDoctorGroups.length;
    const currTransactions = Number(currTxAgg._sum.amount ?? 0);
    const prevTransactions = Number(prevTxAgg._sum.amount ?? 0);

    return {
      period: {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
        previousFrom: prevFromDate.toISOString(),
        previousTo: prevToDate.toISOString(),
      },
      patients: {
        total: currPatients,
        previousTotal: prevPatients,
        percentageChange: calculatePercentageChange(currPatients, prevPatients),
      },
      appointments: {
        total: currAppointments,
        previousTotal: prevAppointments,
        percentageChange: calculatePercentageChange(
          currAppointments,
          prevAppointments,
        ),
      },
      doctors: {
        total: currDoctors,
        previousTotal: prevDoctors,
        percentageChange: calculatePercentageChange(currDoctors, prevDoctors),
      },
      transactions: {
        total: Number(currTransactions.toFixed(2)),
        previousTotal: Number(prevTransactions.toFixed(2)),
        percentageChange: calculatePercentageChange(
          currTransactions,
          prevTransactions,
        ),
      },
    };
  }

  async getPatientStats(hospitalId: string, from?: string, to?: string) {
    const { fromDate, toDate, dayLabels } = resolveDateRange(from, to);

    const rows = await this.prisma.$queryRaw<RawPatientStatRow[]>`
      WITH first_visits AS (
        SELECT "patientId", MIN(DATE("scheduledAt" AT TIME ZONE 'UTC')) AS first_date
        FROM "Appointment"
        WHERE "hospitalId" = ${hospitalId}
        GROUP BY "patientId"
      ),
      daily AS (
        SELECT
          DATE(a."scheduledAt" AT TIME ZONE 'UTC') AS day,
          COUNT(DISTINCT CASE WHEN fv.first_date = DATE(a."scheduledAt" AT TIME ZONE 'UTC') THEN a."patientId" END)::int AS new_patients,
          COUNT(DISTINCT CASE WHEN fv.first_date < DATE(a."scheduledAt" AT TIME ZONE 'UTC') THEN a."patientId" END)::int AS old_patients
        FROM "Appointment" a
        INNER JOIN first_visits fv ON fv."patientId" = a."patientId"
        WHERE a."hospitalId" = ${hospitalId}
          AND a."scheduledAt" >= ${fromDate}
          AND a."scheduledAt" <= ${toDate}
        GROUP BY DATE(a."scheduledAt" AT TIME ZONE 'UTC')
      )
      SELECT day, new_patients, old_patients
      FROM daily
      ORDER BY day ASC
    `;

    const byDay = new Map<string, { newPatients: number; oldPatients: number }>();
    for (const row of rows) {
      const key = formatUtcDateKey(new Date(row.day));
      byDay.set(key, {
        newPatients: Number(row.new_patients),
        oldPatients: Number(row.old_patients),
      });
    }

    const series = dayLabels.map((date) => {
      const counts = byDay.get(date) ?? { newPatients: 0, oldPatients: 0 };
      return {
        date,
        newPatients: counts.newPatients,
        oldPatients: counts.oldPatients,
      };
    });

    const totalPatients = series.reduce(
      (sum, item) => sum + item.newPatients + item.oldPatients,
      0,
    );

    return {
      totalPatients,
      series,
    };
  }

  async getGenderSplit(hospitalId: string, from?: string, to?: string) {
    const { fromDate, toDate } = resolveDateRange(from, to);

    const visitingPatients = await this.prisma.appointment.findMany({
      where: {
        hospitalId,
        scheduledAt: { gte: fromDate, lte: toDate },
      },
      select: {
        patientId: true,
        patient: { select: { gender: true } },
      },
      distinct: ['patientId'],
    });

    let maleCount = 0;
    let femaleCount = 0;
    for (const record of visitingPatients) {
      if (record.patient.gender === Gender.MALE) maleCount++;
      else if (record.patient.gender === Gender.FEMALE) femaleCount++;
    }

    const total = maleCount + femaleCount;
    const malePercentage =
      total === 0 ? 0 : Number(((maleCount / total) * 100).toFixed(1));
    const femalePercentage =
      total === 0 ? 0 : Number(((femaleCount / total) * 100).toFixed(1));

    return {
      total,
      maleCount,
      femaleCount,
      malePercentage,
      femalePercentage,
    };
  }

  async getTopDepartments(hospitalId: string, from?: string, to?: string) {
    const { fromDate, toDate } = resolveDateRange(from, to);

    const departments = await this.prisma.department.findMany({
      where: { hospitalId },
      select: {
        id: true,
        name: true,
        color: true,
        appointments: {
          where: {
            hospitalId,
            scheduledAt: { gte: fromDate, lte: toDate },
          },
          select: {
            id: true,
            transactions: {
              where: {
                hospitalId,
                status: TransactionStatus.PAID,
              },
              select: { amount: true },
            },
          },
        },
      },
    });

    const items = departments
      .map((dept) => {
        const appointmentCount = dept.appointments.length;
        const revenue = dept.appointments.reduce((deptSum, appt) => {
          const apptRev = appt.transactions.reduce(
            (txSum, tx) => txSum + Number(tx.amount),
            0,
          );
          return deptSum + apptRev;
        }, 0);

        return {
          departmentId: dept.id,
          name: dept.name,
          color: dept.color,
          appointmentCount,
          revenue: Number(revenue.toFixed(2)),
        };
      })
      .sort((a, b) => b.appointmentCount - a.appointmentCount);

    const totalAppointments = items.reduce(
      (sum, d) => sum + d.appointmentCount,
      0,
    );
    const totalRevenue = Number(
      items.reduce((sum, d) => sum + d.revenue, 0).toFixed(2),
    );

    return {
      totalAppointments,
      totalRevenue,
      departments: items,
    };
  }
}
