import { Prisma } from "@repo/database"

export function isUniqueConflict(error: unknown, field: string): boolean {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== "P2002"
  ) {
    return false
  }

  const target = error.meta?.target

  if (Array.isArray(target)) {
    return target.some((item) => String(item).includes(field))
  }

  if (typeof target === "string") {
    return target.includes(field)
  }

  return false
}
