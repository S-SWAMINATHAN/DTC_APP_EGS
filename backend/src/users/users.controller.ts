import { Controller, Get, Req } from '@nestjs/common';
import { ApiTags, ApiHeader } from '@nestjs/swagger';

@ApiTags('Users (RLS Test)')
@Controller('users')
export class UsersController {
  @Get('rls-test')
  @ApiHeader({ name: 'x-hospital-id', required: true })
  async testRlsIsolation(@Req() req: any) {
    // TenantMiddleware already SET app.current_hospital_id run pannirukkum
    const client = req.dbClient;
    await client.query('SET ROLE app_user');
    const result = await client.query('SELECT id, hospital_id, email, role FROM users');
    await client.query('RESET ROLE');

    return {
      active_tenant_id: req.headers['x-hospital-id'],
      isolated_user_count: result.rows.length,
      users: result.rows,
    };
  }
}
