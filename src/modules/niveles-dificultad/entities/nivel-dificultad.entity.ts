import { Column, Entity, PrimaryColumn } from 'typeorm';

export type CodigoDificultad = 'baja' | 'media' | 'alta';

@Entity('niveles_dificultad')
export class NivelDificultad {
  // smallint sembrado (ids fijos), sin autogeneración.
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'text', unique: true })
  codigo: CodigoDificultad;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'smallint', unique: true })
  orden: number;
}
