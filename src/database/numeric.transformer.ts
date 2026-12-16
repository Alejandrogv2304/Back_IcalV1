import { ValueTransformer } from 'typeorm';

/**
 * TypeORM devuelve las columnas `numeric` como string para no perder
 * precisión. Este transformer las convierte a `number` al leer y las deja
 * pasar tal cual al escribir. Se usa en las columnas `numeric(5,2)`
 * (`simulacros.porcentaje`, `resultados_materia.porcentaje`).
 */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null): number | null | undefined => value,
  from: (value?: string | null): number | null | undefined =>
    value === null || value === undefined ? value : Number(value),
};
