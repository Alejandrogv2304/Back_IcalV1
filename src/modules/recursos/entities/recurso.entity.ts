import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TipoMimeRecurso =
  'image/webp' | 'image/png' | 'image/jpeg' | 'image/svg+xml';

@Entity('recursos')
export class Recurso {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  clave: string;

  @Column({ name: 'tipo_mime', type: 'text' })
  tipoMime: TipoMimeRecurso;

  // Máximo 2 MiB (2097152 bytes), validado por CHECK.
  @Column({ type: 'int' })
  bytes: number;

  @Column({ type: 'int', nullable: true })
  ancho: number | null;

  @Column({ type: 'int', nullable: true })
  alto: number | null;

  @Column({ name: 'hash_sha256', type: 'bytea', unique: true })
  hashSha256: Buffer;

  @Column({ name: 'texto_alternativo', type: 'text' })
  textoAlternativo: string;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;
}
