import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type EstadoPregunta = 'borrador' | 'activa' | 'inactiva';

@Entity('preguntas')
export class Pregunta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'codigo_externo', type: 'text', unique: true })
  codigoExterno: string;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  // FK compuesta (materia_id, competencia_id) -> competencias.
  @Column({ name: 'competencia_id', type: 'int', nullable: true })
  competenciaId: number | null;

  // FK compuesta (materia_id, tema_id) -> temas.
  @Column({ name: 'tema_id', type: 'int', nullable: true })
  temaId: number | null;

  @Column({ name: 'dificultad_id', type: 'smallint' })
  dificultadId: number;

  // FK compuesta (materia_id, contexto_id) -> contextos.
  @Column({ name: 'contexto_id', type: 'uuid', nullable: true })
  contextoId: string | null;

  @Column({ name: 'orden_en_contexto', type: 'smallint', nullable: true })
  ordenEnContexto: number | null;

  @Column({ name: 'enunciado_md', type: 'text' })
  enunciadoMd: string;

  // No exponer en DTO de estudiantes durante un simulacro en curso.
  @Column({ name: 'explicacion_md', type: 'text', nullable: true })
  explicacionMd: string | null;

  @Column({ type: 'text', default: 'borrador' })
  estado: EstadoPregunta;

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
