import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiBody({ schema: { example: { hospitalId: '11111111-1111-1111-1111-111111111111', email: 'admin@apollo.com', password: 'Password@123', role: 'HOSPITAL_ADMIN' } } })
  register(@Body() body: { hospitalId: string; email: string; password: string; role: string }) {
    return this.authService.register(body);
  }

  @Post('login')
  @ApiBody({ schema: { example: { hospitalId: '11111111-1111-1111-1111-111111111111', email: 'admin@apollo.com', password: 'Password@123' } } })
  login(@Body() body: { hospitalId: string; email: string; password: string }) {
    return this.authService.login(body);
  }

  @Get('profile')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.HOSPITAL_ADMIN, Role.HR_MANAGER, Role.DOCTOR, Role.STAFF, Role.PATIENT)
  getProfile(@Req() req: any) {
    return req.user;
  }
}
