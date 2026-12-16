import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { numericTransformer } from '../../../database/numeric.transformer';

export type EstadoSimulacro =
  'en_curso' | 'finalizado' | 'expirado' | 'abandonado';
export type ModoSimulacro = 'practica' | 'cronometrado';

@Entity('simulacros')
export class Simulacro {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ type: 'text', default: 'en_curso' })
  estado: EstadoSimulacro;

  @Column({ type: 'text', default: 'practica' })
  modo: ModoSimulacro;

  @Column({ type: 'jsonb' })
  configuracion: Record<string, unknown>;

  @Column({ name: 'total_preguntas', type: 'smallint' })
  totalPreguntas: number;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;

  @Column({ name: 'fecha_limite', type: 'timestamptz', nullable: true })
  fechaLimite: Date | null;

  @Column({ name: 'finalizado_en', type: 'timestamptz', nullable: true })
  finalizadoEn: Date | null;

  @Column({ name: 'duracion_segundos', type: 'int', nullable: true })
  duracionSegundos: number | null;

  @Column({ type: 'smallint', nullable: true })
  correctas: number | null;

  @Column({ type: 'smallint', nullable: true })
  incorrectas: number | null;

  @Column({ name: 'sin_responder', type: 'smallint', nullable: true })
  sinResponder: number | null;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  porcentaje: number | null;

  @Column({ name: 'version_calificacion', type: 'smallint', default: 1 })
  versionCalificacion: number;
}
