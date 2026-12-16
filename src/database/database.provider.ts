import postgres from 'postgres';
import { ConfigService } from '@nestjs/config';

export const DATABASE = Symbol('DATABASE');

export const databaseProvider = {
  provide: DATABASE,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const url = config.getOrThrow<string>('DATABASE_URL');

    return postgres(url, {
      ssl: 'require',
    });
  },
};
