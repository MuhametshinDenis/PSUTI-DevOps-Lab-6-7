/**
 * Парсит строку со значениями через запятую в массив строк.
 *
 * Используется для env-переменных вида `a,b,c`.
 *
 * @param data - Параметры парсинга.
 * @param data.value - Строка со значениями, разделёнными запятой.
 * @returns Массив непустых строк после trim. Для пустой строки — `[]`.
 *
 * @example
 * parseArray({ value: 'https://a.com, https://b.com' });
 * // ['https://a.com', 'https://b.com']
 *
 * @example
 * parseArray({ value: 'single' });
 * // ['single']
 */
export function parseArray(data: { value: string }) {
  return data.value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
}
