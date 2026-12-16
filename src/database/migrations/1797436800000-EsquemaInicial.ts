import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migración inicial del modelo de simulacros Saber 11.
 *
 * El DDL se escribe a mano a partir del SQL probado en PostgreSQL 16 (la
 * fuente de verdad del modelo), porque los decoradores de TypeORM no
 * expresan igual: índices parciales (`WHERE ...`), `UNIQUE ... DEFERRABLE
 * INITIALLY DEFERRED`, las llaves foráneas compuestas, ni los `CHECK`
 * multicolumna / `num_nonnulls(...)`. Cada sentencia se ejecuta por
 * separado (el protocolo extendido de pg no admite varias por consulta).
 */
export class EsquemaInicial1797436800000 implements MigrationInterface {
  name = 'EsquemaInicial1797436800000';

  private readonly up_statements: string[] = [
    // =========================================================
    // BANCO DE PREGUNTAS
    // =========================================================
    `CREATE TABLE materias (
      id          smallint PRIMARY KEY,
      codigo      text NOT NULL UNIQUE CHECK (codigo ~ '^[A-Z]{2,4}$'),
      nombre      text NOT NULL,
      orden       smallint NOT NULL,
      activa      boolean NOT NULL DEFAULT true
    )`,

    `CREATE TABLE niveles_dificultad (
      id          smallint PRIMARY KEY,
      codigo      text NOT NULL UNIQUE CHECK (codigo IN ('baja', 'media', 'alta')),
      nombre      text NOT NULL,
      orden       smallint NOT NULL UNIQUE
    )`,

    `CREATE TABLE competencias (
      id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      materia_id  smallint NOT NULL REFERENCES materias(id),
      codigo      text NOT NULL,
      nombre      text NOT NULL,
      descripcion text,
      activa      boolean NOT NULL DEFAULT true,
      UNIQUE (materia_id, codigo),
      UNIQUE (materia_id, id)
    )`,

    `CREATE TABLE temas (
      id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      materia_id     smallint NOT NULL REFERENCES materias(id),
      tema_padre_id  integer,
      codigo         text NOT NULL,
      nombre         text NOT NULL,
      activa         boolean NOT NULL DEFAULT true,
      UNIQUE (materia_id, codigo),
      UNIQUE (materia_id, id),
      FOREIGN KEY (materia_id, tema_padre_id) REFERENCES temas(materia_id, id),
      CHECK (tema_padre_id IS NULL OR tema_padre_id <> id)
    )`,

    `CREATE TABLE contextos (
      id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      codigo_externo       text NOT NULL UNIQUE,
      materia_id           smallint NOT NULL REFERENCES materias(id),
      titulo               text,
      contenido_md         text NOT NULL,
      permite_subconjunto  boolean NOT NULL DEFAULT false,
      activa               boolean NOT NULL DEFAULT true,
      version_actual       integer NOT NULL DEFAULT 1 CHECK (version_actual >= 1),
      fuente               text,
      creado_en            timestamptz NOT NULL DEFAULT now(),
      actualizado_en       timestamptz NOT NULL DEFAULT now(),
      UNIQUE (materia_id, id)
    )`,

    `CREATE TABLE preguntas (
      id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      codigo_externo     text NOT NULL UNIQUE,
      materia_id         smallint NOT NULL REFERENCES materias(id),
      competencia_id     integer,
      tema_id            integer,
      dificultad_id      smallint NOT NULL REFERENCES niveles_dificultad(id),
      contexto_id        uuid,
      orden_en_contexto  smallint CHECK (orden_en_contexto >= 1),
      enunciado_md       text NOT NULL,
      explicacion_md     text,
      estado             text NOT NULL DEFAULT 'borrador'
                         CHECK (estado IN ('borrador', 'activa', 'inactiva')),
      version_actual     integer NOT NULL DEFAULT 1 CHECK (version_actual >= 1),
      fuente             text,
      creado_en          timestamptz NOT NULL DEFAULT now(),
      actualizado_en     timestamptz NOT NULL DEFAULT now(),
      FOREIGN KEY (materia_id, competencia_id) REFERENCES competencias(materia_id, id),
      FOREIGN KEY (materia_id, tema_id)        REFERENCES temas(materia_id, id),
      FOREIGN KEY (materia_id, contexto_id)    REFERENCES contextos(materia_id, id),
      CHECK ((contexto_id IS NULL) = (orden_en_contexto IS NULL)),
      CONSTRAINT uq_preguntas_orden_contexto
        UNIQUE (contexto_id, orden_en_contexto) DEFERRABLE INITIALLY DEFERRED
    )`,

    `CREATE INDEX ix_preguntas_activas_seleccion
      ON preguntas (materia_id, dificultad_id, tema_id)
      WHERE estado = 'activa'`,

    `CREATE INDEX ix_preguntas_contexto ON preguntas (contexto_id) WHERE contexto_id IS NOT NULL`,

    `CREATE INDEX ix_preguntas_competencia ON preguntas (competencia_id)`,

    `CREATE TABLE opciones (
      id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      pregunta_id   uuid NOT NULL REFERENCES preguntas(id) ON DELETE CASCADE,
      letra         char(1) NOT NULL CHECK (letra BETWEEN 'A' AND 'H'),
      contenido_md  text NOT NULL,
      es_correcta   boolean NOT NULL DEFAULT false,
      UNIQUE (pregunta_id, letra)
    )`,

    `CREATE UNIQUE INDEX uq_opciones_una_correcta
      ON opciones (pregunta_id) WHERE es_correcta`,

    `CREATE TABLE recursos (
      id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      clave              text NOT NULL UNIQUE,
      tipo_mime          text NOT NULL CHECK (tipo_mime IN ('image/webp', 'image/png', 'image/jpeg', 'image/svg+xml')),
      bytes              integer NOT NULL CHECK (bytes > 0 AND bytes <= 2097152),
      ancho              integer,
      alto               integer,
      hash_sha256        bytea NOT NULL UNIQUE,
      texto_alternativo  text NOT NULL,
      creado_en          timestamptz NOT NULL DEFAULT now()
    )`,

    `CREATE TABLE recurso_usos (
      id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      recurso_id   uuid NOT NULL REFERENCES recursos(id) ON DELETE RESTRICT,
      contexto_id  uuid REFERENCES contextos(id) ON DELETE CASCADE,
      pregunta_id  uuid REFERENCES preguntas(id) ON DELETE CASCADE,
      opcion_id    uuid REFERENCES opciones(id) ON DELETE CASCADE,
      CHECK (num_nonnulls(contexto_id, pregunta_id, opcion_id) = 1)
    )`,

    `CREATE INDEX ix_recurso_usos_recurso ON recurso_usos (recurso_id)`,

    `CREATE TABLE contextos_versiones (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      contexto_id  uuid NOT NULL REFERENCES contextos(id) ON DELETE RESTRICT,
      version      integer NOT NULL,
      contenido    jsonb NOT NULL,
      creado_en    timestamptz NOT NULL DEFAULT now(),
      UNIQUE (contexto_id, version)
    )`,

    `CREATE TABLE preguntas_versiones (
      id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      pregunta_id          uuid NOT NULL REFERENCES preguntas(id) ON DELETE RESTRICT,
      version              integer NOT NULL,
      contexto_version_id  uuid REFERENCES contextos_versiones(id),
      orden_en_contexto    smallint,
      contenido            jsonb NOT NULL,
      letra_correcta       char(1) NOT NULL CHECK (letra_correcta BETWEEN 'A' AND 'H'),
      explicacion_md       text,
      materia_id           smallint NOT NULL REFERENCES materias(id),
      competencia_id       integer REFERENCES competencias(id),
      tema_id              integer REFERENCES temas(id),
      dificultad_id        smallint NOT NULL REFERENCES niveles_dificultad(id),
      creado_en            timestamptz NOT NULL DEFAULT now(),
      UNIQUE (pregunta_id, version)
    )`,

    // =========================================================
    // USUARIOS, SESIONES Y PLANES
    // =========================================================
    `CREATE TABLE usuarios (
      id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      nombre_usuario       text NOT NULL CHECK (nombre_usuario ~ '^[a-z0-9_.]{3,30}$'),
      correo               text NOT NULL CHECK (correo = lower(correo) AND length(correo) <= 254),
      hash_contrasena      text NOT NULL,
      correo_verificado    boolean NOT NULL DEFAULT false,
      correo_verificado_en timestamptz,
      rol                  text NOT NULL DEFAULT 'estudiante'
                           CHECK (rol IN ('estudiante', 'editor', 'admin')),
      estado               text NOT NULL DEFAULT 'activo'
                           CHECK (estado IN ('activo', 'bloqueado', 'eliminado')),
      creado_en            timestamptz NOT NULL DEFAULT now(),
      ultimo_acceso_en     timestamptz,
      CHECK (correo_verificado = (correo_verificado_en IS NOT NULL))
    )`,

    `CREATE UNIQUE INDEX uq_usuarios_correo ON usuarios (correo)`,

    `CREATE UNIQUE INDEX uq_usuarios_nombre_usuario ON usuarios (nombre_usuario)`,

    `CREATE TABLE perfiles (
      usuario_id             uuid PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
      nombre                 text NOT NULL CHECK (length(nombre) BETWEEN 1 AND 80),
      grado                  text CHECK (grado IN ('10', '11', 'egresado', 'otro')),
      departamento           text,
      fecha_prueba_objetivo  date,
      version_terminos       text NOT NULL,
      terminos_aceptados_en  timestamptz NOT NULL,
      actualizado_en         timestamptz NOT NULL DEFAULT now()
    )`,

    `CREATE TABLE sesiones (
      id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id      uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      hash_token      bytea NOT NULL UNIQUE,
      creada_en       timestamptz NOT NULL DEFAULT now(),
      expira_en       timestamptz NOT NULL,
      ultimo_uso_en   timestamptz NOT NULL DEFAULT now(),
      revocada_en     timestamptz,
      agente_usuario  text,
      ip              inet
    )`,

    `CREATE INDEX ix_sesiones_usuario ON sesiones (usuario_id) WHERE revocada_en IS NULL`,

    `CREATE TABLE tokens_un_uso (
      id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id  uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      tipo        text NOT NULL CHECK (tipo IN ('verificacion_correo', 'recuperacion_contrasena')),
      hash_token  bytea NOT NULL UNIQUE,
      expira_en   timestamptz NOT NULL,
      usado_en    timestamptz,
      creado_en   timestamptz NOT NULL DEFAULT now()
    )`,

    `CREATE INDEX ix_tokens_usuario_tipo ON tokens_un_uso (usuario_id, tipo)`,

    `CREATE TABLE planes (
      id                smallint PRIMARY KEY,
      codigo            text NOT NULL UNIQUE,
      nombre            text NOT NULL,
      descripcion       text,
      precio            integer NOT NULL DEFAULT 0 CHECK (precio >= 0),
      moneda            char(3) NOT NULL DEFAULT 'COP',
      periodo           text NOT NULL CHECK (periodo IN ('ninguno', 'mensual', 'trimestral', 'anual')),
      es_publico        boolean NOT NULL DEFAULT true,
      activo            boolean NOT NULL DEFAULT true
    )`,

    `CREATE TABLE caracteristicas (
      id           smallint PRIMARY KEY,
      codigo       text NOT NULL UNIQUE,
      descripcion  text NOT NULL,
      tipo         text NOT NULL CHECK (tipo IN ('booleano', 'limite'))
    )`,

    `CREATE TABLE plan_caracteristicas (
      plan_id            smallint NOT NULL REFERENCES planes(id) ON DELETE CASCADE,
      caracteristica_id  smallint NOT NULL REFERENCES caracteristicas(id),
      habilitada         boolean NOT NULL DEFAULT true,
      limite             integer CHECK (limite IS NULL OR limite >= 0),
      PRIMARY KEY (plan_id, caracteristica_id)
    )`,

    `CREATE TABLE suscripciones (
      id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id             uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      plan_id                smallint NOT NULL REFERENCES planes(id),
      estado                 text NOT NULL
                             CHECK (estado IN ('pendiente_pago', 'en_prueba', 'activa', 'cancelada', 'vencida')),
      inicio_en              timestamptz NOT NULL,
      fin_en                 timestamptz,
      cancelada_en           timestamptz,
      renovacion_automatica  boolean NOT NULL DEFAULT false,
      origen                 text NOT NULL CHECK (origen IN ('manual', 'promocion', 'pago')),
      proveedor              text,
      referencia_externa     text,
      creado_en              timestamptz NOT NULL DEFAULT now(),
      actualizado_en         timestamptz NOT NULL DEFAULT now(),
      CHECK (fin_en IS NULL OR fin_en > inicio_en),
      UNIQUE (proveedor, referencia_externa)
    )`,

    `CREATE UNIQUE INDEX uq_suscripcion_vigente
      ON suscripciones (usuario_id) WHERE estado IN ('en_prueba', 'activa')`,

    `CREATE INDEX ix_suscripciones_vencimiento ON suscripciones (fin_en) WHERE estado IN ('en_prueba', 'activa')`,

    // =========================================================
    // SIMULACROS, RESULTADOS Y PAGOS
    // =========================================================
    `CREATE TABLE simulacros (
      id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id            uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      estado                text NOT NULL DEFAULT 'en_curso'
                            CHECK (estado IN ('en_curso', 'finalizado', 'expirado', 'abandonado')),
      modo                  text NOT NULL DEFAULT 'practica' CHECK (modo IN ('practica', 'cronometrado')),
      configuracion         jsonb NOT NULL,
      total_preguntas       smallint NOT NULL CHECK (total_preguntas BETWEEN 1 AND 300),
      creado_en             timestamptz NOT NULL DEFAULT now(),
      fecha_limite          timestamptz,
      finalizado_en         timestamptz,
      duracion_segundos     integer CHECK (duracion_segundos >= 0),
      correctas             smallint CHECK (correctas >= 0),
      incorrectas           smallint CHECK (incorrectas >= 0),
      sin_responder         smallint CHECK (sin_responder >= 0),
      porcentaje            numeric(5,2) CHECK (porcentaje BETWEEN 0 AND 100),
      version_calificacion  smallint NOT NULL DEFAULT 1,
      CHECK (modo <> 'cronometrado' OR fecha_limite IS NOT NULL),
      CHECK ((estado IN ('finalizado', 'expirado')) = (finalizado_en IS NOT NULL)),
      CHECK (correctas IS NULL OR correctas + incorrectas + sin_responder = total_preguntas)
    )`,

    `CREATE INDEX ix_simulacros_usuario_historial
      ON simulacros (usuario_id, finalizado_en DESC) WHERE estado IN ('finalizado', 'expirado')`,

    `CREATE INDEX ix_simulacros_usuario_creado ON simulacros (usuario_id, creado_en DESC)`,

    `CREATE INDEX ix_simulacros_en_curso ON simulacros (fecha_limite) WHERE estado = 'en_curso'`,

    `CREATE TABLE simulacro_preguntas (
      id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      simulacro_id         uuid NOT NULL REFERENCES simulacros(id) ON DELETE CASCADE,
      pregunta_version_id  uuid NOT NULL REFERENCES preguntas_versiones(id) ON DELETE RESTRICT,
      pregunta_id          uuid NOT NULL REFERENCES preguntas(id) ON DELETE RESTRICT,
      posicion             smallint NOT NULL CHECK (posicion >= 1),
      orden_opciones       char(1)[] NOT NULL,
      usuario_id           uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      materia_id           smallint NOT NULL REFERENCES materias(id),
      competencia_id       integer REFERENCES competencias(id),
      tema_id              integer REFERENCES temas(id),
      dificultad_id        smallint NOT NULL REFERENCES niveles_dificultad(id),
      letra_elegida        char(1) CHECK (letra_elegida BETWEEN 'A' AND 'H'),
      respondida_en        timestamptz,
      tiempo_ms            integer CHECK (tiempo_ms >= 0),
      marcada_revision     boolean NOT NULL DEFAULT false,
      es_correcta          boolean,
      UNIQUE (simulacro_id, posicion),
      UNIQUE (simulacro_id, pregunta_id)
    )`,

    `CREATE INDEX ix_sp_usuario_pregunta ON simulacro_preguntas (usuario_id, pregunta_id)`,

    `CREATE INDEX ix_sp_usuario_materia_tema ON simulacro_preguntas (usuario_id, materia_id, tema_id)`,

    `CREATE INDEX ix_sp_usuario_dificultad ON simulacro_preguntas (usuario_id, dificultad_id)`,

    `CREATE TABLE resultados_materia (
      simulacro_id   uuid NOT NULL REFERENCES simulacros(id) ON DELETE CASCADE,
      materia_id     smallint NOT NULL REFERENCES materias(id),
      usuario_id     uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      finalizado_en  timestamptz NOT NULL,
      total          smallint NOT NULL CHECK (total > 0),
      correctas      smallint NOT NULL CHECK (correctas >= 0),
      incorrectas    smallint NOT NULL CHECK (incorrectas >= 0),
      sin_responder  smallint NOT NULL CHECK (sin_responder >= 0),
      porcentaje     numeric(5,2) NOT NULL CHECK (porcentaje BETWEEN 0 AND 100),
      PRIMARY KEY (simulacro_id, materia_id),
      CHECK (correctas + incorrectas + sin_responder = total)
    )`,

    `CREATE INDEX ix_rm_usuario_materia_fecha ON resultados_materia (usuario_id, materia_id, finalizado_en)`,

    `CREATE TABLE pagos (
      id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      usuario_id          uuid NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
      suscripcion_id      uuid REFERENCES suscripciones(id),
      proveedor           text NOT NULL CHECK (proveedor IN ('wompi', 'mercadopago')),
      referencia_interna  text NOT NULL UNIQUE,
      referencia_externa  text,
      monto               integer NOT NULL CHECK (monto > 0),
      moneda              char(3) NOT NULL DEFAULT 'COP',
      estado              text NOT NULL
                          CHECK (estado IN ('pendiente', 'aprobado', 'rechazado', 'anulado', 'error', 'reembolsado')),
      metodo              text,
      creado_en           timestamptz NOT NULL DEFAULT now(),
      actualizado_en      timestamptz NOT NULL DEFAULT now(),
      UNIQUE (proveedor, referencia_externa)
    )`,

    `CREATE INDEX ix_pagos_usuario ON pagos (usuario_id, creado_en DESC)`,

    `CREATE TABLE eventos_pago (
      id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      proveedor          text NOT NULL,
      id_evento_externo  text NOT NULL,
      tipo               text NOT NULL,
      payload            jsonb NOT NULL,
      firma_valida       boolean NOT NULL,
      recibido_en        timestamptz NOT NULL DEFAULT now(),
      procesado_en       timestamptz,
      error              text,
      UNIQUE (proveedor, id_evento_externo)
    )`,
  ];

  // Orden inverso de dependencias para el rollback. CASCADE limpia índices
  // y restricciones asociadas.
  private readonly down_tables: string[] = [
    'eventos_pago',
    'pagos',
    'resultados_materia',
    'simulacro_preguntas',
    'simulacros',
    'suscripciones',
    'plan_caracteristicas',
    'caracteristicas',
    'planes',
    'tokens_un_uso',
    'sesiones',
    'perfiles',
    'usuarios',
    'preguntas_versiones',
    'contextos_versiones',
    'recurso_usos',
    'recursos',
    'opciones',
    'preguntas',
    'contextos',
    'temas',
    'competencias',
    'niveles_dificultad',
    'materias',
  ];

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const sql of this.up_statements) {
      await queryRunner.query(sql);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const tabla of this.down_tables) {
      await queryRunner.query(`DROP TABLE IF EXISTS ${tabla} CASCADE`);
    }
  }
}
