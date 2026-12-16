import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Uso de un recurso en exactamente uno de: contexto, pregunta u opción.
 * El CHECK `num_nonnulls(contexto_id, pregunta_id, opcion_id) = 1` lo
 * garantiza a nivel de base de datos.
 */
@Entity('recurso_usos')
export class RecursoUso {
  // bigint GENERATED ALWAYS AS IDENTITY (TypeORM lo devuelve como string).
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ name: 'recurso_id', type: 'uuid' })
  recursoId: string;

  @Column({ name: 'contexto_id', type: 'uuid', nullable: true })
  contextoId: string | null;

  @Column({ name: 'pregunta_id', type: 'uuid', nullable: true })
  preguntaId: string | null;

  @Column({ name: 'opcion_id', type: 'uuid', nullable: true })
  opcionId: string | null;
}
