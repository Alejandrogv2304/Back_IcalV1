import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('temas')
export class Tema {
  // integer GENERATED ALWAYS AS IDENTITY
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id: number;

  @Column({ name: 'materia_id', type: 'smallint' })
  materiaId: number;

  // Árbol de temas: FK compuesta (materia_id, tema_padre_id) -> temas.
  @Column({ name: 'tema_padre_id', type: 'int', nullable: true })
  temaPadreId: number | null;

  @Column({ type: 'text' })
  codigo: string;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'boolean', default: true })
  activa: boolean;
}
