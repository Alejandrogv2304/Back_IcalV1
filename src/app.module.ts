import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { MailModule } from './modules/mail/mail.module';

// Banco de preguntas
import { MateriasModule } from './modules/materias/materias.module';
import { NivelesDificultadModule } from './modules/niveles-dificultad/niveles-dificultad.module';
import { CompetenciasModule } from './modules/competencias/competencias.module';
import { TemasModule } from './modules/temas/temas.module';
import { ContextosModule } from './modules/contextos/contextos.module';
import { PreguntasModule } from './modules/preguntas/preguntas.module';
import { OpcionesModule } from './modules/opciones/opciones.module';
import { RecursosModule } from './modules/recursos/recursos.module';
import { RecursoUsosModule } from './modules/recurso-usos/recurso-usos.module';
import { ContextosVersionesModule } from './modules/contextos-versiones/contextos-versiones.module';
import { PreguntasVersionesModule } from './modules/preguntas-versiones/preguntas-versiones.module';

// Usuarios, sesiones y planes
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { PerfilesModule } from './modules/perfiles/perfiles.module';
import { SesionesModule } from './modules/sesiones/sesiones.module';
import { TokensUnUsoModule } from './modules/tokens-un-uso/tokens-un-uso.module';
import { PlanesModule } from './modules/planes/planes.module';
import { CaracteristicasModule } from './modules/caracteristicas/caracteristicas.module';
import { PlanCaracteristicasModule } from './modules/plan-caracteristicas/plan-caracteristicas.module';
import { SuscripcionesModule } from './modules/suscripciones/suscripciones.module';

// Simulacros, resultados y pagos
import { SimulacrosModule } from './modules/simulacros/simulacros.module';
import { SimulacroPreguntasModule } from './modules/simulacro-preguntas/simulacro-preguntas.module';
import { ResultadosMateriaModule } from './modules/resultados-materia/resultados-materia.module';
import { PagosModule } from './modules/pagos/pagos.module';
import { EventosPagoModule } from './modules/eventos-pago/eventos-pago.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Límite global de peticiones (defensa básica anti-abuso): 100 por minuto.
    // Endpoints sensibles como login aplican un límite más estricto encima.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // synchronize SOLO en desarrollo: TypeORM crea/actualiza las tablas
        // a partir de las entidades. En cualquier otro entorno (incluido
        // production y cuando NODE_ENV no está definido) queda en false y el
        // esquema solo cambia con migraciones.
        const esDesarrollo = config.get<string>('NODE_ENV') === 'development';

        return {
          type: 'postgres' as const,
          url: config.getOrThrow<string>('DATABASE_URL'),
          ssl: { rejectUnauthorized: false },
          synchronize: esDesarrollo,
          migrationsRun: false,
          autoLoadEntities: true,
        };
      },
    }),
    DatabaseModule,
    HealthModule,
    MailModule,
    AuthModule,

    // Banco de preguntas
    MateriasModule,
    NivelesDificultadModule,
    CompetenciasModule,
    TemasModule,
    ContextosModule,
    PreguntasModule,
    OpcionesModule,
    RecursosModule,
    RecursoUsosModule,
    ContextosVersionesModule,
    PreguntasVersionesModule,

    // Usuarios, sesiones y planes
    UsuariosModule,
    PerfilesModule,
    SesionesModule,
    TokensUnUsoModule,
    PlanesModule,
    CaracteristicasModule,
    PlanCaracteristicasModule,
    SuscripcionesModule,

    // Simulacros, resultados y pagos
    SimulacrosModule,
    SimulacroPreguntasModule,
    ResultadosMateriaModule,
    PagosModule,
    EventosPagoModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Activa el límite de peticiones en toda la aplicación.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
