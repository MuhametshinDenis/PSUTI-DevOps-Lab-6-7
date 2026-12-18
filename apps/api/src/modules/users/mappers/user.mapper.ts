import type { User } from "@repo/database"
import { UserResponseDto } from "../dtos/user-response.dto.js"

export class UserMapper {
  public static toResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }
}
