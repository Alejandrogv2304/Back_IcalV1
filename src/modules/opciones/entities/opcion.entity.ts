import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('opciones')
export class Opcion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pregunta_id', type: 'uuid' })
  preguntaId: string;

  // Letra de A a H (hasta 8 opciones).
  @Column({ type: 'char', length: 1 })
  letra: string;

  @Column({ name: 'contenido_md', type: 'text' })
  contenidoMd: string;

  // No exponer en DTO de estudiantes durante un simulacro en curso.
  @Column({ name: 'es_correcta', type: 'boolean', default: false })
  esCorrecta: boolean;
}
