import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { type Sql } from 'postgres';
import { DATABASE } from '../../database/database.provider';

@Injectable()
export class HealthService {
  constructor(@Inject(DATABASE) private readonly db: Sql) {}

  async check() {
    try {
      await this.db`SELECT 1`;

      return {
        status: 'ok',
        database: 'up',
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'down',
      });
    }
  }
}
