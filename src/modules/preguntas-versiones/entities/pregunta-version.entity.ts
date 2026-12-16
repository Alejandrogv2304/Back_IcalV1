import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Versiones inmutables de una pregunta. Editar una pregunta activa crea una
 * fila nueva con `version + 1`; las versiones nunca se modifican ni se borran.
 */
@Entity('preguntas_versiones')
export class PreguntaVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pregunta_id', type: 'uuid' })
  preguntaId: string;

  @Column({ type: 'int' })
  version: number;

  @Column({ name: 'contexto_version_id', type: 'uuid', nullable: true })
  contextoVersionId: string | null;

  @Column({ name: 'orden_en_contexto', type: 'smallint', nullable: true })
  ordenEnContexto: number | null;

  @Column({ type: 'jsonb' })
  contenido: Record<string, unknown>;

  // No exponer en DTO de estudiantes durante un simulacro en curso.
  @Column({ name: 'letra_correcta', type: 'char', length: 1 })
  letraCorrecta: string;

  @Column({ name: 'explicacion_md', type: 'text', nullable: true })
  explicacionMd: string | null;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  @Column({ name: 'competencia_id', type: 'int', nullable: true })
  competenciaId: number | null;

  @Column({ name: 'tema_id', type: 'int', nullable: true })
  temaId: number | null;

  @Column({ name: 'dificultad_id', type: 'smallint' })
  dificultadId: number;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;
}
