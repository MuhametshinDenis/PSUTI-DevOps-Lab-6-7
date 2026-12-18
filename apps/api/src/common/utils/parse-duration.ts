/**
 * Supported output units for duration parsing.
 */
type DurationUnit = "ms" | "s"

const DURATION_MS = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
  mo: 2_592_000_000,
  y: 31_536_000_000,
} as const

/**
 * Parses a human-readable duration string into milliseconds or seconds.
 *
 * Supported units:
 * - `ms` — milliseconds
 * - `s` — seconds
 * - `m` — minutes
 * - `h` — hours
 * - `d` — days
 * - `w` — weeks
 * - `mo` — months (30 days)
 * - `y` — years (365 days)
 *
 * Decimal values are supported, such as `1.5h` or `0.5d`.
 *
 * @param options - Duration parsing options.
 * @param options.value - Duration string to parse.
 * @param options.unit - Output unit. Defaults to `ms`.
 *
 * @returns The parsed duration in the requested unit.
 *
 * @throws {Error} If the duration string has an invalid format.
 *
 * @example
 * parseDuration({ value: '30m' });
 * // 1800000
 *
 * @example
 * parseDuration({ value: '30m', unit: 's' });
 * // 1800
 *
 * @example
 * parseDuration({ value: '1.5h' });
 * // 5400000
 */
export function parseDuration({
  value,
  unit = "ms",
}: {
  value: string
  unit?: DurationUnit
}): number {
  const match = value.match(/^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|mo|y)$/)

  if (!match) {
    throw new Error(`Invalid duration: ${value}`)
  }

  const amount = Number(match[1])
  const durationUnit = match[2] as keyof typeof DURATION_MS

  const milliseconds = amount * DURATION_MS[durationUnit]

  return unit === "ms" ? milliseconds : Math.floor(milliseconds / 1_000)
}
