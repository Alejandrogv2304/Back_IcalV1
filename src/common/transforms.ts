/**
 * Normaliza un valor de texto a minúsculas y sin espacios en los extremos.
 * Pensado para usarse con `@Transform` de class-transformer (correo,
 * nombre de usuario). Si el valor no es string, lo deja igual.
 */
export function aMinusculas({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}
