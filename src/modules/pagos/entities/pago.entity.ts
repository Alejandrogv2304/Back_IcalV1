import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type ProveedorPago = 'wompi' | 'mercadopago';
export type EstadoPago =
  'pendiente' | 'aprobado' | 'rechazado' | 'anulado' | 'error' | 'reembolsado';

@Entity('pagos')
export class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ name: 'suscripcion_id', type: 'uuid', nullable: true })
  suscripcionId: string | null;

  @Column({ type: 'text' })
  proveedor: ProveedorPago;

  @Column({ name: 'referencia_interna', type: 'text', unique: true })
  referenciaInterna: string;

  @Column({ name: 'referencia_externa', type: 'text', nullable: true })
  referenciaExterna: string | null;

  @Column({ type: 'int' })
  monto: number;

  @Column({ type: 'char', length: 3, default: 'COP' })
  moneda: string;

  @Column({ type: 'text' })
  estado: EstadoPago;

  @Column({ type: 'text', nullable: true })
  metodo: string | null;

  @Column({ name: 'creado_en', type: 'timestamptz', default: () => 'now()' })
  creadoEn: Date;

  @Column({
    name: 'actualizado_en',
    type: 'timestamptz',
    default: () => 'now()',
  })
  actualizadoEn: Date;
}
