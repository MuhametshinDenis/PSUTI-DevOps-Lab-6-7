import { Role } from "@repo/database"
import { ApiProperty } from "@nestjs/swagger"

export class UserResponseDto {
  @ApiProperty({ description: "Идентификатор пользователя", example: 1 })
  id: number

  @ApiProperty({
    description: "Электронная почта",
    example: "client@example.com",
  })
  email: string

  @ApiProperty({ description: "Имя", example: "Иван" })
  firstName: string

  @ApiProperty({ description: "Фамилия", example: "Петров" })
  lastName: string

  @ApiProperty({
    description: "Телефон",
    example: "+79990000000",
    nullable: true,
  })
  phone: string | null

  @ApiProperty({
    description:
      "Роль: client — клиент, barber — мастер, admin — администратор",
    enum: Object.values(Role),
    example: Role.CLIENT,
  })
  role: Role

  @ApiProperty({
    description: "Дата создания, UTC",
    type: String,
    format: "date-time",
  })
  createdAt: Date

  @ApiProperty({
    description: "Дата изменения, UTC",
    type: String,
    format: "date-time",
  })
  updatedAt: Date
}
