import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';

// Carga DATABASE_URL del .env para el CLI de TypeORM (migraciones).
config();

/**
 * DataSource usado por el CLI de TypeORM (`typeorm migration:*`).
 *
 * La aplicación NestJS configura su propia conexión en `AppModule` mediante
 * `TypeOrmModule.forRootAsync`. Este archivo existe solo para que el CLI
 * pueda ejecutar y revertir migraciones fuera del contexto de Nest.
 *
 * `synchronize: false` siempre: el esquema solo cambia con migraciones.
 *
 * MIGRACIONES DESACTIVADAS POR AHORA (fase de desarrollo). El archivo de
 * migración sigue en `migrations/` sin registrarse. Para reactivarlas,
 * descomenta la línea `migrations` de abajo.
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  synchronize: false,
  logging: ['error', 'migration'],
  // Lee las entidades desde las carpetas `entities/` de cada módulo.
  entities: [__dirname + '/../modules/**/entities/*.entity.{ts,js}'],
  // Migraciones desactivadas por ahora (ver nota de arriba):
  // migrations: [__dirname + '/migrations/*.{ts,js}'],
  migrations: [],
});

export default AppDataSource;
