import { Injectable, NestMiddleware, Inject, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Pool } from 'pg';
import { PG_POOL } from '../../database/database.module';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const hospitalId = req.headers['x-hospital-id'] as string;

    if (!hospitalId) {
      throw new BadRequestException('Missing x-hospital-id header for tenant isolation');
    }

    const client = await this.pool.connect();
    try {
      await client.query(`SET app.current_hospital_id = '${hospitalId}'`);
      (req as any).dbClient = client;

      res.on('finish', async () => {
        await client.query('RESET app.current_hospital_id');
        client.release();
      });

      next();
    } catch (error) {
      client.release();
      throw error;
    }
  }
}
