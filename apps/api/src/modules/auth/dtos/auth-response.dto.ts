import { ApiProperty } from "@nestjs/swagger"
import { UserResponseDto } from "../../users/dtos/user-response.dto.js"

export class AuthResponseDto {
  @ApiProperty({
    description: "Профиль пользователя без хэша пароля",
    type: UserResponseDto,
  })
  user: UserResponseDto

  @ApiProperty({
    description:
      "Токен доступа. Передавайте в заголовке Authorization: Bearer <accessToken>",
    example: "eyJzdWIiOjF9.signature",
  })
  accessToken: string
}
