import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator"

export class LoginDto {
  @ApiProperty({
    description: "Электронная почта, указанная при регистрации",
    example: "client@example.com",
  })
  @IsEmail()
  email: string

  @ApiProperty({
    description: "Пароль",
    example: "secret123",
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string
}
