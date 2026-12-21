import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, HealthIndicatorResult } from '@nestjs/terminus';
import { Pool } from 'pg';
import { Redis } from 'ioredis';
import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';

@Controller('health')
export class HealthController {
  constructor(private health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.checkDatabase(),
      () => this.checkRedis(),
      () => this.checkStorage(),
    ]);
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  private async checkDatabase(): Promise<HealthIndicatorResult> {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
      await pool.query('SELECT 1');
      return { database: { status: 'up' } };
    } catch (error) {
      return { database: { status: 'down', message: this.getErrorMessage(error) } };
    } finally {
      await pool.end();
    }
  }

  private async checkRedis(): Promise<HealthIndicatorResult> {
    const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
    });
    try {
      await redis.ping();
      return { redis: { status: 'up' } };
    } catch (error) {
      return { redis: { status: 'down', message: this.getErrorMessage(error) } };
    } finally {
      redis.disconnect();
    }
  }

  private async checkStorage(): Promise<HealthIndicatorResult> {
    const s3 = new S3Client({
      region: process.env.AWS_REGION || 'ap-south-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
    try {
      await s3.send(new HeadBucketCommand({ Bucket: process.env.S3_BUCKET_NAME }));
      return { storage: { status: 'up' } };
    } catch (error) {
      return { storage: { status: 'down', message: this.getErrorMessage(error) } };
    }
  }
}
