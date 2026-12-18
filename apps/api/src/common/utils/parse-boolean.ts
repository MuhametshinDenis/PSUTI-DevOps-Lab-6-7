/**
 * Парсит строковое boolean-значение из env/конфига.
 *
 * Допустимы только `true` и `false` (без учёта регистра).
 *
 * @param options - Параметры парсинга.
 * @param options.value - Строка `"true"` или `"false"`.
 * @returns Соответствующее boolean-значение.
 *
 * @throws {Error} Если строка не является `true`/`false`.
 *
 * @example
 * parseBoolean({ value: 'true' });
 * // true
 *
 * @example
 * parseBoolean({ value: 'FALSE' });
 * // false
 */
export function parseBoolean({ value }: { value: string }) {
  const normalized = value.toLowerCase()

  if (normalized !== "true" && normalized !== "false") {
    throw new Error("Expected value to be boolean")
  }

  return normalized === "true"
}
