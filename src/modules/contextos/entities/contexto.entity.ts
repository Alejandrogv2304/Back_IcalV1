import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('contextos')
export class Contexto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'codigo_externo', type: 'text', unique: true })
  codigoExterno: string;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  @Column({ type: 'text', nullable: true })
  titulo: string | null;

  @Column({ name: 'contenido_md', type: 'text' })
  contenidoMd: string;

  @Column({ name: 'permite_subconjunto', type: 'boolean', default: false })
  permiteSubconjunto: boolean;

  @Column({ type: 'boolean', default: true })
  activa: boolean;

  @Column({ name: 'version_actual', type: 'int', default: 1 })
  versionActual: number;

  @Column({ type: 'text', nullable: true })
  fuente: string | null;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;

  @Column({
    name: 'actualizado_en',
    type: 'timestamptz',
    default: () => 'now()',
  })
  actualizadoEn: Date;
}
