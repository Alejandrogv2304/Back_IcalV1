import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Bitácora idempotente de webhooks de pago. UNIQUE (proveedor, id_evento_externo). */
@Entity('eventos_pago')
export class EventoPago {
  // bigint GENERATED ALWAYS AS IDENTITY (TypeORM lo devuelve como string).
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'ALWAYS',
  })
  id: string;

  @Column({ type: 'text' })
  proveedor: string;

  @Column({ name: 'id_evento_externo', type: 'text' })
  idEventoExterno: string;

  @Column({ type: 'text' })
  tipo: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, unknown>;

  @Column({ name: 'firma_valida', type: 'boolean' })
  firmaValida: boolean;

  @Column({ name: 'recibido_en', type: 'timestamptz', default: () => 'now()' })
  recibidoEn: Date;

  @Column({ name: 'procesado_en', type: 'timestamptz', nullable: true })
  procesadoEn: Date | null;

  @Column({ type: 'text', nullable: true })
  error: string | null;
}
