import type { Role } from "@repo/database"

export type AuthenticatedUser = {
  id: number
  role: Role
}
