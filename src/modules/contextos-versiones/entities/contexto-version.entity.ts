import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('contextos_versiones')
export class ContextoVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'contexto_id', type: 'uuid' })
  contextoId: string;

  @Column({ type: 'int' })
  version: number;

  @Column({ type: 'jsonb' })
  contenido: Record<string, unknown>;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;
}
