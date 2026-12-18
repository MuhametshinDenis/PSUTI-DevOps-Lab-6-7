import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator"

export class CreateServiceDto {
  @ApiProperty({
    description: "Название услуги",
    example: "Мужская стрижка",
    maxLength: 120,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name: string

  @ApiPropertyOptional({
    description: "Описание услуги",
    example: "Стрижка машинкой и ножницами",
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string

  @ApiProperty({
    description: "Длительность в минутах",
    example: 60,
    minimum: 5,
    maximum: 480,
  })
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(480)
  durationMinutes: number

  @ApiProperty({
    description: "Цена в рублях, до двух знаков после запятой",
    example: 1500,
    minimum: 0,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999.99)
  price: number
}
