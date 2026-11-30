import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import type { AuthUser } from '../common/interfaces/auth-user.interface.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate hospital user and return JWT' })
  @ApiResponse({ status: 200, description: 'JWT token and user profile' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @Public()
  @Get('demo-accounts')
  @ApiOperation({ summary: 'List seeded hospital test accounts from database' })
  @ApiResponse({ status: 200, description: 'List of test user profiles' })
  getDemoAccounts() {
    return this.authService.getDemoAccounts();
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Load authenticated user profile from database' })
  @ApiResponse({ status: 200, description: 'Database-backed user profile' })
  getProfile(@CurrentUser() user: AuthUser) {
    return this.authService.getProfile(user.userId, user.hospitalId);
  }
}
