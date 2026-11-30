import { describe, expect, it, vi, beforeEach } from 'vitest';
import { DashboardService } from './dashboard.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

describe('DashboardService', () => {
  let service: DashboardService;
  let mockPrisma: {
    appointment: {
      groupBy: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    transaction: {
      aggregate: ReturnType<typeof vi.fn>;
    };
    department: {
      findMany: ReturnType<typeof vi.fn>;
    };
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockPrisma = {
      appointment: {
        groupBy: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      transaction: {
        aggregate: vi.fn().mockResolvedValue({ _sum: { amount: 0 } }),
      },
      department: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      $queryRaw: vi.fn().mockResolvedValue([]),
    };

    service = new DashboardService(mockPrisma as unknown as PrismaService);
  });

  it('zero-fills missing days and maps new vs old patients accurately', async () => {
    mockPrisma.$queryRaw.mockResolvedValueOnce([
      {
        day: new Date('2026-05-25T00:00:00.000Z'),
        new_patients: 4,
        old_patients: 2,
      },
      {
        day: new Date('2026-05-27T00:00:00.000Z'),
        new_patients: 1,
        old_patients: 5,
      },
    ]);

    const result = await service.getPatientStats(
      'hospital-a',
      '2026-05-25',
      '2026-05-27',
    );

    expect(result.totalPatients).toBe(12);
    expect(result.series).toEqual([
      { date: '2026-05-25', newPatients: 4, oldPatients: 2 },
      { date: '2026-05-26', newPatients: 0, oldPatients: 0 },
      { date: '2026-05-27', newPatients: 1, oldPatients: 5 },
    ]);
  });

  it('enforces hospital isolation on every dashboard query', async () => {
    const hospitalA = 'hospital-a-uuid';
    const hospitalB = 'hospital-b-uuid';

    await service.getSummary(hospitalA, '2026-05-25', '2026-05-31');
    await service.getGenderSplit(hospitalA, '2026-05-25', '2026-05-31');
    await service.getTopDepartments(hospitalA, '2026-05-25', '2026-05-31');

    for (const call of mockPrisma.appointment.count.mock.calls) {
      expect(call[0].where.hospitalId).toBe(hospitalA);
      expect(call[0].where.hospitalId).not.toBe(hospitalB);
    }

    for (const call of mockPrisma.appointment.groupBy.mock.calls) {
      expect(call[0].where.hospitalId).toBe(hospitalA);
    }

    for (const call of mockPrisma.transaction.aggregate.mock.calls) {
      expect(call[0].where.hospitalId).toBe(hospitalA);
    }

    expect(mockPrisma.appointment.findMany.mock.calls[0][0].where.hospitalId).toBe(
      hospitalA,
    );
    expect(mockPrisma.department.findMany.mock.calls[0][0].where.hospitalId).toBe(
      hospitalA,
    );
  });
});
