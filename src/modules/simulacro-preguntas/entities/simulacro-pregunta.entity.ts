import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('simulacro_preguntas')
export class SimulacroPregunta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'simulacro_id', type: 'uuid' })
  simulacroId: string;

  @Column({ name: 'pregunta_version_id', type: 'uuid' })
  preguntaVersionId: string;

  @Column({ name: 'pregunta_id', type: 'uuid' })
  preguntaId: string;

  @Column({ type: 'smallint' })
  posicion: number;

  // char(1)[]: orden barajado de las letras de opción mostradas al estudiante.
  @Column({ name: 'orden_opciones', type: 'char', length: 1, array: true })
  ordenOpciones: string[];

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  @Column({ name: 'competencia_id', type: 'int', nullable: true })
  competenciaId: number | null;

  @Column({ name: 'tema_id', type: 'int', nullable: true })
  temaId: number | null;

  @Column({ name: 'dificultad_id', type: 'smallint' })
  dificultadId: number;

  @Column({ name: 'letra_elegida', type: 'char', length: 1, nullable: true })
  letraElegida: string | null;

  @Column({ name: 'respondida_en', type: 'timestamptz', nullable: true })
  respondidaEn: Date | null;

  @Column({ name: 'tiempo_ms', type: 'int', nullable: true })
  tiempoMs: number | null;

  @Column({ name: 'marcada_revision', type: 'boolean', default: false })
  marcadaRevision: boolean;

  @Column({ name: 'es_correcta', type: 'boolean', nullable: true })
  esCorrecta: boolean | null;
}
