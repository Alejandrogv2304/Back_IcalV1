import { Column, Entity, PrimaryColumn } from 'typeorm';
import { numericTransformer } from '../../../database/numeric.transformer';

/** Resultado por materia de un simulacro. PK compuesta (simulacro_id, materia_id). */
@Entity('resultados_materia')
export class ResultadoMateria {
  @PrimaryColumn({ name: 'simulacro_id', type: 'uuid' })
  simulacroId: string;

  @PrimaryColumn({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ name: 'finalizado_en', type: 'timestamptz' })
  finalizadoEn: Date;

  @Column({ type: 'smallint' })
  total: number;

  @Column({ type: 'smallint' })
  correctas: number;

  @Column({ type: 'smallint' })
  incorrectas: number;

  @Column({ name: 'sin_responder', type: 'smallint' })
  sinResponder: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: numericTransformer,
  })
  porcentaje: number;
}
