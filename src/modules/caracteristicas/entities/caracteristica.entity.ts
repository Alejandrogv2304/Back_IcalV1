import { Column, Entity, PrimaryColumn } from 'typeorm';

export type TipoCaracteristica = 'booleano' | 'limite';

@Entity('caracteristicas')
export class Caracteristica {
  // smallint sembrado (ids fijos), sin autogeneración.
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({ type: 'text', unique: true })
  codigo: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ type: 'text' })
  tipo: TipoCaracteristica;
}
