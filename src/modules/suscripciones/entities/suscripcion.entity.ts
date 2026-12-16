import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type EstadoSuscripcion =
  'pendiente_pago' | 'en_prueba' | 'activa' | 'cancelada' | 'vencida';
export type OrigenSuscripcion = 'manual' | 'promocion' | 'pago';

@Entity('suscripciones')
export class Suscripcion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ name: 'plan_id', type: 'smallint' })
  planId: number;

  @Column({ type: 'text' })
  estado: EstadoSuscripcion;

  @Column({ name: 'inicio_en', type: 'timestamptz' })
  inicioEn: Date;

  @Column({ name: 'fin_en', type: 'timestamptz', nullable: true })
  finEn: Date | null;

  @Column({ name: 'cancelada_en', type: 'timestamptz', nullable: true })
  canceladaEn: Date | null;

  @Column({ name: 'renovacion_automatica', type: 'boolean', default: false })
  renovacionAutomatica: boolean;

  @Column({ type: 'text' })
  origen: OrigenSuscripcion;

  @Column({ type: 'text', nullable: true })
  proveedor: string | null;

  @Column({ name: 'referencia_externa', type: 'text', nullable: true })
  referenciaExterna: string | null;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;

  @Column({
    name: 'actualizado_en',
    type: 'timestamptz',
    default: () => 'now()',
  })
  actualizadoEn: Date;
}
