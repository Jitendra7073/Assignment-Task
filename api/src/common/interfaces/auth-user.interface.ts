import type { Role } from '@prisma/client';

export interface AuthUser {
  userId: string;
  hospitalId: string;
  email: string;
  role: Role;
}
