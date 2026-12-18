export function isoWeekday(date: Date): number {
  const day = date.getUTCDay()
  return day === 0 ? 7 : day
}

export function minutesOfDay(date: Date): number {
  return date.getUTCHours() * 60 + date.getUTCMinutes()
}

export function formatClock(date: Date): string {
  const hours = date.getUTCHours().toString().padStart(2, "0")
  const minutes = date.getUTCMinutes().toString().padStart(2, "0")
  return `${hours}:${minutes}`
}

export function clockToTimeDate(value: string): Date {
  const [hours, minutes] = value.split(":").map(Number)
  return new Date(Date.UTC(1970, 0, 1, hours, minutes, 0, 0))
}

export function minutesFromClock(value: string): number {
  const [hours, minutes] = value.split(":").map(Number)
  return hours * 60 + minutes
}

export function isSameUtcDay(left: Date, right: Date): boolean {
  return (
    left.getUTCFullYear() === right.getUTCFullYear() &&
    left.getUTCMonth() === right.getUTCMonth() &&
    left.getUTCDate() === right.getUTCDate()
  )
}

export function formatPrice(price: {
  toFixed(digits: number): string
}): string {
  return price.toFixed(2)
}
