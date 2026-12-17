import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { IsNull, Repository } from 'typeorm';
import { hashearToken } from '../../common/tokens';
import { Sesion } from '../sesiones/entities/sesion.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { IS_PUBLIC_KEY } from './public.decorator';
import { RequestAutenticado } from './request-autenticado';

/**
 * Guard global de autenticación por token de sesión (Bearer).
 *
 * Ligero: una búsqueda de la sesión por el hash del token (no se guarda el
 * token en claro) y una del usuario. Seguro: valida que la sesión no esté
 * revocada ni expirada y que la cuenta siga activa. Los endpoints con
 * `@Public()` se omiten.
 */
@Injectable()
export class SesionAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Sesion) private readonly sesiones: Repository<Sesion>,
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const esPublico = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublico) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestAutenticado>();
    const token = this.extraerToken(request);
    if (!token) {
      throw new UnauthorizedException('No autenticado');
    }

    const sesion = await this.sesiones.findOne({
      where: { hashToken: hashearToken(token), revocadaEn: IsNull() },
    });
    if (!sesion || sesion.expiraEn < new Date()) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    const usuario = await this.usuarios.findOne({
      where: { id: sesion.usuarioId },
    });
    if (!usuario || usuario.estado !== 'activo') {
      throw new UnauthorizedException('La cuenta no está activa');
    }

    // Disponibles para los controladores vía @UsuarioActual() / @SesionActual().
    request.usuario = usuario;
    request.sesion = sesion;
    return true;
  }

  private extraerToken(request: Request): string | null {
    const cabecera = request.headers.authorization;
    if (typeof cabecera !== 'string') {
      return null;
    }
    const [tipo, valor] = cabecera.split(' ');
    return tipo === 'Bearer' && valor ? valor : null;
  }
}
