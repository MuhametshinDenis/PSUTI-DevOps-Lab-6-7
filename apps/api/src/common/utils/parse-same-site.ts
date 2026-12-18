type SameSite = "lax" | "strict" | "none"

/**
 * Парсит строковое значение cookie SameSite.
 *
 * Допустимые значения (без учёта регистра): `lax`, `strict`, `none`.
 *
 * @param options - Параметры парсинга.
 * @param options.value - Строковое значение SameSite.
 * @returns Нормализованное значение SameSite в нижнем регистре.
 *
 * @throws {Error} Если значение не входит в допустимый набор.
 *
 * @example
 * parseSameSite({ value: 'Lax' });
 * // 'lax'
 *
 * @example
 * parseSameSite({ value: 'none' });
 * // 'none'
 */
export function parseSameSite({ value }: { value: string }): SameSite {
  const normalized = value.toLowerCase()

  if (
    normalized !== "lax" &&
    normalized !== "strict" &&
    normalized !== "none"
  ) {
    throw new Error(`Invalid SameSite value: ${value}`)
  }

  return normalized
}
