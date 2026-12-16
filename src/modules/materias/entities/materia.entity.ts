import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('materias')
export class Materia {
  // smallint sembrado (ids fijos), sin autogeneración.
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'text', unique: true })
  codigo: string;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'smallint' })
  orden: number;

  @Column({ type: 'boolean', default: true })
  activa: boolean;
}
