import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sesiones')
export class Sesion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ name: 'hash_token', type: 'bytea', unique: true })
  hashToken: Buffer;

  @Column({ name: 'creada_en', type: 'timestamptz', default: () => 'now()' })
  creadaEn: Date;

  @Column({ name: 'expira_en', type: 'timestamptz' })
  expiraEn: Date;

  @Column({
    name: 'ultimo_uso_en',
    type: 'timestamptz',
    default: () => 'now()',
  })
  ultimoUsoEn: Date;

  @Column({ name: 'revocada_en', type: 'timestamptz', nullable: true })
  revocadaEn: Date | null;

  @Column({ name: 'agente_usuario', type: 'text', nullable: true })
  agenteUsuario: string | null;

  @Column({ type: 'inet', nullable: true })
  ip: string | null;
}
