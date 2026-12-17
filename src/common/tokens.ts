import { createHash, randomBytes } from 'node:crypto';

/**
 * Utilidades para tokens de un solo uso y de sesión.
 *
 * Seguridad: al usuario se le entrega el token en claro (por correo o en la
 * respuesta de login), pero en la base de datos SOLO se guarda su hash
 * SHA-256. Así, si alguien lee la tabla, no obtiene tokens utilizables.
 */

/** Genera un token aleatorio (256 bits) y su hash SHA-256 para almacenar. */
export function generarToken(): { token: string; hash: Buffer } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: hashearToken(token) };
}

/** Calcula el hash SHA-256 de un token recibido, para buscarlo en la base. */
export function hashearToken(token: string): Buffer {
  return createHash('sha256').update(token).digest();
}
