import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { MailModule } from '../mail/mail.module';
import { SesionesModule } from '../sesiones/sesiones.module';
import { TokensUnUsoModule } from '../tokens-un-uso/tokens-un-uso.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SesionAuthGuard } from './sesion-auth.guard';

@Module({
  // Importa los módulos que exportan los repositorios que usan el servicio
  // y el guard (Usuario, Sesion, TokenUnUso).
  imports: [UsuariosModule, SesionesModule, TokensUnUsoModule, MailModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    // Guard de autenticación aplicado a TODA la app; los endpoints con
    // @Public() quedan exentos.
    { provide: APP_GUARD, useClass: SesionAuthGuard },
  ],
})
export class AuthModule {}
