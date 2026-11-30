import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from './jwt.strategy.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { hospital: { select: { id: true, name: true, code: true } } },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      sub: user.id,
      hospitalId: user.hospitalId,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        hospital: user.hospital,
      },
    };
  }

  async getProfile(userId: string, hospitalId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        hospitalId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        hospital: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User profile not found');
    }

    return user;
  }

  async getDemoAccounts() {
    return this.prisma.user.findMany({
      orderBy: [{ hospital: { name: 'asc' } }, { role: 'asc' }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        hospital: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });
  }
}
