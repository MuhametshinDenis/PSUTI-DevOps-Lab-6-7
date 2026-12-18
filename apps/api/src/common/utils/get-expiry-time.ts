import { parseDuration } from "./parse-duration.js"

/**
 * Вычисляет Unix timestamp (мс) окончания срока относительно текущего момента.
 *
 * @param value - Человекочитаемая длительность, например `1w`, `1mo`, `3d`.
 * @returns Timestamp в миллисекундах: `Date.now() + duration`.
 *
 * @example
 * getExpiryTime('1w');
 * // 1710000000000 — через 7 дней от текущего момента
 *
 * @example
 * getExpiryTime('1mo');
 * // timestamp через ~30 дней
 *
 * @see parseDuration
 */
export function getExpiryTime(value: string): number {
  return Date.now() + parseDuration({ value })
}
