import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator"

export class CreateAppointmentDto {
  @ApiProperty({ description: "Идентификатор мастера", example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  barberId: number

  @ApiProperty({
    description: "Идентификатор услуги, которую оказывает этот мастер",
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  serviceId: number

  @ApiProperty({
    description:
      "Начало записи в UTC. Конец считается по длительности услуги и должен попасть в смену мастера",
    example: "2026-12-21T10:00:00.000Z",
  })
  @IsDateString()
  startsAt: string

  @ApiPropertyOptional({
    description: "Комментарий клиента",
    example: "Короче по бокам",
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string
}
