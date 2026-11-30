import 'dotenv/config';
import {
  AppointmentStatus,
  Gender,
  PrismaClient,
  Role,
  SessionType,
  TransactionStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEPARTMENTS = [
  { name: 'Cardiology', color: '#3B82F6' },
  { name: 'Neurology', color: '#8B5CF6' },
  { name: 'Dermatology', color: '#10B981' },
  { name: 'Orthopedics', color: '#F59E0B' },
  { name: 'Urology', color: '#EC4899' },
  { name: 'Radiology', color: '#06B6D4' },
];

const FIRST_NAMES_MALE = [
  'James', 'Michael', 'David', 'William', 'Dominic', 'Ethan', 'Braun',
  'Thomas', 'Larry', 'Liam', 'Noah', 'Oliver', 'Elijah', 'Lucas', 'Mason',
  'Logan', 'Alexander', 'Jacob', 'Daniel', 'Henry', 'Jackson', 'Sebastian',
];

const FIRST_NAMES_FEMALE = [
  'Emily', 'Olivia', 'Charlotte', 'Brianna', 'Greta', 'Victoria', 'Natalie',
  'Sophia', 'Amelia', 'Isabella', 'Mia', 'Evelyn', 'Harper', 'Camila',
  'Aria', 'Scarlett', 'Luna', 'Chloe', 'Penelope', 'Layla', 'Riley',
];

const LAST_NAMES = [
  'Carter', 'Davis', 'John', 'Miller', 'Smith', 'Foster', 'Bennett',
  'Sullivan', 'Thompson', 'Tucker', 'Marshall', 'McLean', 'Kinney',
  'Wilburn', 'Harrison', 'Adams', 'Brooks', 'Reed', 'Clark', 'Mitchell',
  'Lewis', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott',
];

const REPORT_TYPES = [
  'Hemoglobin',
  'X Ray',
  'MRI Scan',
  'Blood Test',
  'CT Scan',
  'ECG',
];

// Deterministic pseudo-random helper so seed data is reproducible
function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function daysAgo(days: number, hour = 10, minute = 0): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
}

async function seedHospital(
  config: {
    name: string;
    code: string;
    adminEmail: string;
    adminName: string;
    receptionEmail: string;
    receptionName: string;
    seedNum: number;
  },
  adminPasswordHash: string,
  receptionPasswordHash: string,
) {
  const rand = createRng(config.seedNum);

  const hospital = await prisma.hospital.create({
    data: {
      name: config.name,
      code: config.code,
    },
  });

  await prisma.user.createMany({
    data: [
      {
        hospitalId: hospital.id,
        email: config.adminEmail,
        passwordHash: adminPasswordHash,
        name: config.adminName,
        role: Role.ADMIN,
      },
      {
        hospitalId: hospital.id,
        email: config.receptionEmail,
        passwordHash: receptionPasswordHash,
        name: config.receptionName,
        role: Role.RECEPTIONIST,
      },
    ],
  });

  const departments = await Promise.all(
    DEPARTMENTS.map((dept) =>
      prisma.department.create({
        data: {
          hospitalId: hospital.id,
          name: dept.name,
          color: dept.color,
        },
      }),
    ),
  );

  // 15 doctors per hospital
  const doctorInputs = Array.from({ length: 15 }).map((_, i) => {
    const isFemale = i % 3 === 1;
    const first = isFemale
      ? FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length]
      : FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length];
    const last = LAST_NAMES[(i * 3 + config.seedNum) % LAST_NAMES.length];
    const dept = departments[i % departments.length];
    return {
      hospitalId: hospital.id,
      departmentId: dept.id,
      name: `Dr. ${first} ${last}`,
      isAvailable: i % 4 !== 1,
    };
  });
  const doctors = await prisma.doctor.createManyAndReturn({
    data: doctorInputs,
  });

  // 150 patients per hospital
  const patientInputs = Array.from({ length: 150 }).map((_, idx) => {
    const i = idx + 1;
    const gender = rand() < 0.54 ? Gender.MALE : Gender.FEMALE;
    const firstPool = gender === Gender.MALE ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE;
    const first = firstPool[Math.floor(rand() * firstPool.length)];
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const createdDaysAgo = Math.floor(rand() * 60);
    return {
      hospitalId: hospital.id,
      patientCode: `PT${String(i).padStart(4, '0')}`,
      name: `${first} ${last}`,
      gender,
      createdAt: daysAgo(createdDaysAgo, 9, 0),
    };
  });
  const patients = await prisma.patient.createManyAndReturn({
    data: patientInputs,
  });

  // 300 appointments spread over the last 60 days
  const statuses = [
    AppointmentStatus.COMPLETED,
    AppointmentStatus.COMPLETED,
    AppointmentStatus.IN_PROGRESS,
    AppointmentStatus.PENDING,
    AppointmentStatus.CANCELLED,
  ];
  const sessionTypes = [SessionType.CONSULTATION, SessionType.VISIT];

  const appointmentInputs = Array.from({ length: 300 }).map((_, i) => {
    const patientIndex =
      i < 150 ? i : Math.floor(rand() * Math.min(patients.length, 95));
    const patient = patients[patientIndex];
    const doctor = doctors[Math.floor(rand() * doctors.length)];
    const dayOffset = Math.floor(rand() * 60);
    const hour = 8 + Math.floor(rand() * 10);
    const minute = rand() < 0.5 ? 0 : 30;
    const status =
      dayOffset === 0 && i % 3 === 0
        ? AppointmentStatus.PENDING
        : statuses[Math.floor(rand() * statuses.length)];

    return {
      hospitalId: hospital.id,
      patientId: patient.id,
      doctorId: doctor.id,
      departmentId: doctor.departmentId,
      sessionType: sessionTypes[Math.floor(rand() * sessionTypes.length)],
      status,
      scheduledAt: daysAgo(dayOffset, hour, minute),
    };
  });

  const createdAppointments = await prisma.appointment.createManyAndReturn({
    data: appointmentInputs,
  });

  // Create transactions for non-cancelled appointments (~220 transactions over last 60 days)
  const transactionData = createdAppointments
    .filter((a) => a.status !== AppointmentStatus.CANCELLED)
    .map((appt) => {
      const amount = Number((75 + rand() * 350).toFixed(2));
      const txStatus =
        appt.status === AppointmentStatus.COMPLETED
          ? TransactionStatus.PAID
          : rand() < 0.7
            ? TransactionStatus.PAID
            : TransactionStatus.PENDING;

      return {
        hospitalId: hospital.id,
        patientId: appt.patientId,
        appointmentId: appt.id,
        amount,
        status: txStatus,
        createdAt: appt.scheduledAt,
      };
    });

  await prisma.transaction.createMany({ data: transactionData });

  // Create ~40 patient reports
  const reportData = Array.from({ length: 40 }).map((_, idx) => ({
    hospitalId: hospital.id,
    patientId: patients[idx % patients.length].id,
    reportType: REPORT_TYPES[idx % REPORT_TYPES.length],
    createdAt: daysAgo(Math.floor(rand() * 30), 14, 0),
  }));
  await prisma.patientReport.createMany({ data: reportData });

  return {
    hospital: hospital.name,
    adminEmail: config.adminEmail,
    doctors: doctors.length,
    patients: patients.length,
    appointments: createdAppointments.length,
    transactions: transactionData.length,
    reports: reportData.length,
  };
}

async function main() {
  console.log('Cleaning existing data...');
  await prisma.transaction.deleteMany();
  await prisma.patientReport.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();
  await prisma.hospital.deleteMany();

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const receptionPasswordHash = await bcrypt.hash('Reception@123', 10);

  const h1 = await seedHospital(
    {
      name: 'City General Hospital',
      code: 'CGH',
      adminEmail: 'admin@citygeneral.com',
      adminName: 'Dr. Sarah Jenkins (Admin)',
      receptionEmail: 'reception@citygeneral.com',
      receptionName: 'Maya Patel (Receptionist)',
      seedNum: 101,
    },
    adminPasswordHash,
    receptionPasswordHash,
  );

  const h2 = await seedHospital(
    {
      name: 'Apollo Metro Care',
      code: 'AMC',
      adminEmail: 'admin@apollometro.com',
      adminName: 'Vikram Mehta (Admin)',
      receptionEmail: 'reception@apollometro.com',
      receptionName: 'Rohan Desai (Receptionist)',
      seedNum: 202,
    },
    adminPasswordHash,
    receptionPasswordHash,
  );

  console.log('Seeded hospitals successfully:');
  console.table([h1, h2]);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
