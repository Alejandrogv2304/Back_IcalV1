import { Column, Entity, PrimaryColumn } from 'typeorm';

export type GradoPerfil = '10' | '11' | 'egresado' | 'otro';

@Entity('perfiles')
export class Perfil {
  // PK y FK a usuarios(id) ON DELETE CASCADE (relación 1:1).
  @PrimaryColumn({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @Column({ type: 'text' })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  grado: GradoPerfil | null;

  @Column({ type: 'text', nullable: true })
  departamento: string | null;

  // TypeORM devuelve `date` como string (YYYY-MM-DD).
  @Column({ name: 'fecha_prueba_objetivo', type: 'date', nullable: true })
  fechaPruebaObjetivo: string | null;

  @Column({ name: 'version_terminos', type: 'text' })
  versionTerminos: string;

  @Column({ name: 'terminos_aceptados_en', type: 'timestamptz' })
  terminosAceptadosEn: Date;

  @Column({
    name: 'actualizado_en',
    type: 'timestamptz',
    default: () => 'now()',
  })
  actualizadoEn: Date;
}
