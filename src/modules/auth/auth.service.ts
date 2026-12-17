import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  hash as hashContrasena,
  verify as verificarContrasena,
} from '@node-rs/argon2';
import { IsNull, Repository } from 'typeorm';
import { generarToken, hashearToken } from '../../common/tokens';
import { Sesion } from '../sesiones/entities/sesion.entity';
import { TokenUnUso } from '../tokens-un-uso/entities/token-un-uso.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { MailService } from '../mail/mail.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

/**
 * Medidas de seguridad aplicadas (buenas prácticas alineadas con NSA/OWASP):
 * - Contraseñas con Argon2id (hash memory-hard), nunca en texto plano.
 * - Tokens aleatorios de 256 bits; en la base solo se guarda su hash SHA-256.
 * - Tokens de un solo uso y con caducidad.
 * - Mensajes genéricos en login y "olvidé mi contraseña" para no revelar si
 *   una cuenta existe (anti-enumeración), más coste de cómputo constante.
 * - Al cambiar la contraseña se revocan todas las sesiones activas.
 * - Datos sensibles (hash, tokens) nunca salen en las respuestas.
 */
@Injectable()
export class AuthService {
  private readonly VERIFICACION_TTL_MS = 24 * 60 * 60 * 1000; // 24 h
  private readonly RECUPERACION_TTL_MS = 60 * 60 * 1000; // 1 h
  private readonly SESION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    @InjectRepository(Sesion) private readonly sesiones: Repository<Sesion>,
    @InjectRepository(TokenUnUso)
    private readonly tokens: Repository<TokenUnUso>,
    private readonly mail: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const yaExiste = await this.usuarios.findOne({
      where: [{ correo: dto.correo }, { nombreUsuario: dto.nombreUsuario }],
    });
    if (yaExiste) {
      throw new ConflictException(
        'El correo o el nombre de usuario ya están registrados',
      );
    }

    const usuario = this.usuarios.create({
      correo: dto.correo,
      nombreUsuario: dto.nombreUsuario,
      hashContrasena: await hashContrasena(dto.contrasena),
    });
    await this.usuarios.save(usuario);

    await this.crearYEnviarTokenVerificacion(usuario.id, usuario.correo);

    return {
      mensaje: 'Cuenta creada. Revisa tu correo para verificarla.',
    };
  }

  async verifyEmail(token: string) {
    const registro = await this.buscarTokenValido(token, 'verificacion_correo');

    // El CHECK exige que correo_verificado y correo_verificado_en vayan juntos.
    await this.usuarios.update(registro.usuarioId, {
      correoVerificado: true,
      correoVerificadoEn: new Date(),
    });
    await this.tokens.update(registro.id, { usadoEn: new Date() });

    return { mensaje: 'Cuenta verificada correctamente.' };
  }

  async login(dto: LoginDto, ip: string | null, agenteUsuario: string | null) {
    const usuario = await this.usuarios.findOne({
      where: { correo: dto.correo },
      select: {
        id: true,
        correo: true,
        nombreUsuario: true,
        rol: true,
        estado: true,
        correoVerificado: true,
        hashContrasena: true, // select:false por defecto; se pide explícito aquí.
      },
    });

    if (!usuario) {
      // Gastamos un hash igual que si existiera, para no delatar por tiempo
      // de respuesta que la cuenta no existe.
      await hashContrasena(dto.contrasena);
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const contrasenaOk = await verificarContrasena(
      usuario.hashContrasena,
      dto.contrasena,
    );
    if (!contrasenaOk) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (usuario.estado !== 'activo') {
      throw new ForbiddenException('La cuenta no está activa');
    }
    if (!usuario.correoVerificado) {
      throw new ForbiddenException(
        'Debes verificar tu correo antes de iniciar sesión',
      );
    }

    const { token, hash } = generarToken();
    const expiraEn = new Date(Date.now() + this.SESION_TTL_MS);
    await this.sesiones.save(
      this.sesiones.create({
        usuarioId: usuario.id,
        hashToken: hash,
        expiraEn,
        ip,
        agenteUsuario,
      }),
    );
    await this.usuarios.update(usuario.id, { ultimoAccesoEn: new Date() });

    return {
      tokenSesion: token,
      expiraEn,
      usuario: {
        id: usuario.id,
        correo: usuario.correo,
        nombreUsuario: usuario.nombreUsuario,
        rol: usuario.rol,
      },
    };
  }

  async forgotPassword(correo: string) {
    const usuario = await this.usuarios.findOne({ where: { correo } });

    // Solo enviamos si la cuenta existe y está activa, pero la respuesta es
    // siempre la misma para no revelar si el correo está registrado.
    if (usuario && usuario.estado === 'activo') {
      const { token, hash } = generarToken();
      await this.tokens.save(
        this.tokens.create({
          usuarioId: usuario.id,
          tipo: 'recuperacion_contrasena',
          hashToken: hash,
          expiraEn: new Date(Date.now() + this.RECUPERACION_TTL_MS),
        }),
      );
      await this.mail.enviarRecuperacion(usuario.correo, token);
    }

    return {
      mensaje:
        'Si existe una cuenta con ese correo, enviamos instrucciones para restablecer la contraseña.',
    };
  }

  async logout(sesionId: string) {
    await this.sesiones.update(sesionId, { revocadaEn: new Date() });
    return { mensaje: 'Sesión cerrada.' };
  }

  async resetPassword(token: string, nuevaContrasena: string) {
    const registro = await this.buscarTokenValido(
      token,
      'recuperacion_contrasena',
    );

    await this.usuarios.update(registro.usuarioId, {
      hashContrasena: await hashContrasena(nuevaContrasena),
    });
    await this.tokens.update(registro.id, { usadoEn: new Date() });

    // Cierra la sesión en todos los dispositivos tras cambiar la contraseña.
    await this.sesiones.update(
      { usuarioId: registro.usuarioId, revocadaEn: IsNull() },
      { revocadaEn: new Date() },
    );

    return { mensaje: 'Contraseña actualizada. Ahora puedes iniciar sesión.' };
  }

  private async crearYEnviarTokenVerificacion(
    usuarioId: string,
    correo: string,
  ): Promise<void> {
    const { token, hash } = generarToken();
    await this.tokens.save(
      this.tokens.create({
        usuarioId,
        tipo: 'verificacion_correo',
        hashToken: hash,
        expiraEn: new Date(Date.now() + this.VERIFICACION_TTL_MS),
      }),
    );
    await this.mail.enviarVerificacionCorreo(correo, token);
  }

  private async buscarTokenValido(
    token: string,
    tipo: TokenUnUso['tipo'],
  ): Promise<TokenUnUso> {
    const registro = await this.tokens.findOne({
      where: { hashToken: hashearToken(token), tipo },
    });

    if (!registro || registro.usadoEn || registro.expiraEn < new Date()) {
      throw new BadRequestException('Token inválido o expirado');
    }
    return registro;
  }
}
