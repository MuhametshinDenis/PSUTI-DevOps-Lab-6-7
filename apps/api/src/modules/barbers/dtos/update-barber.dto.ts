import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsOptional, IsString, MaxLength } from "class-validator"

export class UpdateBarberDto {
  @ApiPropertyOptional({
    description: "Описание мастера. Пустая строка очищает его",
    example: "Барбер с 2018 года",
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string

  @ApiPropertyOptional({
    description: "Принимает ли мастер новые записи",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
