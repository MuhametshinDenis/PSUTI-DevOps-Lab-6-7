import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator"

export class RegisterDto {
  @ApiProperty({
    description: "Электронная почта, по ней выполняется вход",
    example: "client@example.com",
  })
  @IsEmail()
  email: string

  @ApiProperty({
    description:
      "Пароль, не короче 8 символов. В базе хранится только хэш Argon2",
    example: "secret123",
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string

  @ApiProperty({ description: "Имя", example: "Иван", maxLength: 100 })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName: string

  @ApiProperty({ description: "Фамилия", example: "Петров", maxLength: 100 })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName: string

  @ApiPropertyOptional({
    description: "Телефон в свободном формате, до 32 символов",
    example: "+79990000000",
  })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+()\-\s]{5,32}$/)
  phone?: string
}
