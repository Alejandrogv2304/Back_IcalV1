import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type RolUsuario = 'estudiante' | 'editor' | 'admin';
export type EstadoUsuario = 'activo' | 'bloqueado' | 'eliminado';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Se guarda en minúsculas; 3 a 30 caracteres [a-z0-9_.].
  @Column({ name: 'nombre_usuario', type: 'text' })
  nombreUsuario: string;

  // Se guarda en minúsculas.
  @Column({ type: 'text' })
  correo: string;

  // Nunca debe salir en DTO de respuesta: select:false lo excluye por defecto.
  @Column({ name: 'hash_contrasena', type: 'text', select: false })
  hashContrasena: string;

  // Coherente con correo_verificado_en (deben ir juntos, por CHECK).
  @Column({ name: 'correo_verificado', type: 'boolean', default: false })
  correoVerificado: boolean;

  @Column({ name: 'correo_verificado_en', type: 'timestamptz', nullable: true })
  correoVerificadoEn: Date | null;

  @Column({ type: 'text', default: 'estudiante' })
  rol: RolUsuario;

  @Column({ type: 'text', default: 'activo' })
  estado: EstadoUsuario;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;

  @Column({ name: 'ultimo_acceso_en', type: 'timestamptz', nullable: true })
  ultimoAccesoEn: Date | null;
}
