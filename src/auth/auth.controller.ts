import { Controller, Post, Get, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { Roles } from './roles.decorator.js';
import { Role } from './roles.enum.js';

@ApiTags('Auth & RLS Verification')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiBody({ schema: { properties: { email: { type: 'string', example: 'admin@dtc.com' }, password: { type: 'string', example: 'Password123!' } } } })
  async login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body?.email, body?.password);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() req: any) {
    return req.user;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.HOSPITAL_ADMIN)
  @Get('admin-only')
  getAdminResource(@Req() req: any) {
    return { message: 'Authorized admin access granted', user: req.user };
  }

  @ApiBearerAuth()
  @ApiQuery({ name: 'hospitalId', required: false, example: 'hosp-1' })
  @UseGuards(JwtAuthGuard)
  @Get('tenant-records')
  getTenantRecords(@Req() req: any, @Query('hospitalId') targetHospitalId?: string) {
    return this.authService.getTenantRecords(req.user, targetHospitalId);
  }
}
