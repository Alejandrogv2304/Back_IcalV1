import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Tabla puente plan <-> característica. PK compuesta (plan_id, caracteristica_id). */
@Entity('plan_caracteristicas')
export class PlanCaracteristica {
  @PrimaryColumn({ name: 'plan_id', type: 'smallint' })
  planId: number;

  @PrimaryColumn({ name: 'caracteristica_id', type: 'smallint' })
  caracteristicaId: number;

  @Column({ type: 'boolean', default: true })
  habilitada: boolean;

  @Column({ type: 'int', nullable: true })
  limite: number | null;
}
