import { Column, Entity, PrimaryColumn } from 'typeorm';

export type PeriodoPlan = 'ninguno' | 'mensual' | 'trimestral' | 'anual';

@Entity('planes')
export class Plan {
  // smallint sembrado (ids fijos), sin autogeneración.
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'text', unique: true })
  codigo: string;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ type: 'int', default: 0 })
  precio: number;

  @Column({ type: 'char', length: 3, default: 'COP' })
  moneda: string;

  @Column({ type: 'text' })
  periodo: PeriodoPlan;

  @Column({ name: 'es_publico', type: 'boolean', default: true })
  esPublico: boolean;

  @Column({ type: 'boolean', default: true })
  activo: boolean;
}
