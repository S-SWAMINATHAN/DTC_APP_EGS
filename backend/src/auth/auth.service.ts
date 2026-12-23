import { Injectable, Inject, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { PG_POOL } from '../database/database.module';

@Injectable()
export class AuthService {
  constructor(
    @Inject(PG_POOL) private readonly pool: Pool,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: { hospitalId: string; email: string; password: string; role: string }) {
    const hash = await bcrypt.hash(dto.password, 10);
    const client = await this.pool.connect();
    try {
      await client.query(`SET app.current_hospital_id = '${dto.hospitalId}'`);
      const res = await client.query(
        `INSERT INTO users (hospital_id, email, password_hash, role) 
         VALUES ($1, $2, $3, $4) RETURNING id, hospital_id, email, role`,
        [dto.hospitalId, dto.email, hash, dto.role],
      );
      return res.rows[0];
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    } finally {
      await client.query('RESET app.current_hospital_id');
      client.release();
    }
  }

  async login(dto: { hospitalId: string; email: string; password: string }) {
    const client = await this.pool.connect();
    try {
      await client.query(`SET app.current_hospital_id = '${dto.hospitalId}'`);
      const res = await client.query(
        `SELECT * FROM users WHERE email = $1 AND hospital_id = $2`,
        [dto.email, dto.hospitalId],
      );
      const user = res.rows[0];
      if (!user) {
        throw new UnauthorizedException('Invalid credentials or hospital tenant');
      }

      const isMatch = await bcrypt.compare(dto.password, user.password_hash);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const payload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        hospitalId: user.hospital_id,
      };

      return {
        access_token: this.jwtService.sign(payload),
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          hospitalId: user.hospital_id,
        },
      };
    } finally {
      await client.query('RESET app.current_hospital_id');
      client.release();
    }
  }
}
