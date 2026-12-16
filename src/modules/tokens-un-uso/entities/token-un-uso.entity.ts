import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TipoTokenUnUso = 'verificacion_correo' | 'recuperacion_contrasena';

@Entity('tokens_un_uso')
export class TokenUnUso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ type: 'text' })
  tipo: TipoTokenUnUso;

  @Column({ name: 'hash_token', type: 'bytea', unique: true })
  hashToken: Buffer;

  @Column({ name: 'expira_en', type: 'timestamptz' })
  expiraEn: Date;

  @Column({ name: 'usado_en', type: 'timestamptz', nullable: true })
  usadoEn: Date | null;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;
}
