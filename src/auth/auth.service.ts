import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from './roles.enum.js';

const USERS = [
  { id: 'u-1', email: 'superadmin@dtc.com', password: 'Password123!', role: Role.SUPER_ADMIN, hospitalId: 'hosp-1' },
  { id: 'u-2', email: 'admin@dtc.com', password: 'Password123!', role: Role.HOSPITAL_ADMIN, hospitalId: 'hosp-1' },
  { id: 'u-3', email: 'hr@dtc.com', password: 'Password123!', role: Role.HR_MANAGER, hospitalId: 'hosp-1' },
  { id: 'u-4', email: 'doctor@dtc.com', password: 'Password123!', role: Role.DOCTOR, hospitalId: 'hosp-1' },
  { id: 'u-5', email: 'staff@dtc.com', password: 'Password123!', role: Role.STAFF, hospitalId: 'hosp-1' },
  { id: 'u-6', email: 'patient@dtc.com', password: 'Password123!', role: Role.PATIENT, hospitalId: 'hosp-1' },
];

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(email: string, password: string) {
    const user = USERS.find((u) => u.email === email && u.password === password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const payload = { sub: user.id, email: user.email, role: user.role, hospitalId: user.hospitalId };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, role: user.role, hospitalId: user.hospitalId },
    };
  }
}
