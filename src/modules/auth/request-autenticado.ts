import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { Sesion } from '../sesiones/entities/sesion.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

/** Request al que el AuthGuard ya le adjuntó el usuario y la sesión actuales. */
export interface RequestAutenticado extends Request {
  usuario: Usuario;
  sesion: Sesion;
}

/** Inyecta el usuario autenticado en un handler de controlador. */
export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Usuario =>
    ctx.switchToHttp().getRequest<RequestAutenticado>().usuario,
);

/** Inyecta la sesión activa (p. ej. para cerrarla en logout). */
export const SesionActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Sesion =>
    ctx.switchToHttp().getRequest<RequestAutenticado>().sesion,
);
