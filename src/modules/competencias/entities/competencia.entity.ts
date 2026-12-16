import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('competencias')
export class Competencia {
  // integer GENERATED ALWAYS AS IDENTITY
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id: number;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  @Column({ type: 'text' })
  codigo: string;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ type: 'boolean', default: true })
  activa: boolean;
}
