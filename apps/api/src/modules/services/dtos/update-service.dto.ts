import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator"

export class UpdateServiceDto {
  @ApiPropertyOptional({ description: "Название услуги", example: "Стрижка" })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string

  @ApiPropertyOptional({
    description: "Описание. Пустая строка очищает описание",
    example: "Классическая стрижка",
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiPropertyOptional({
    description: "Длительность в минутах",
    example: 45,
    minimum: 5,
    maximum: 480,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(480)
  durationMinutes?: number

  @ApiPropertyOptional({
    description: "Цена в рублях",
    example: 1800,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999.99)
  price?: number

  @ApiPropertyOptional({
    description: "Доступна ли услуга для новой записи",
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
