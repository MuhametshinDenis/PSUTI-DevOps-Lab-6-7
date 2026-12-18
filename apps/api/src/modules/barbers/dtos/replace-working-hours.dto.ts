import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from "class-validator"

const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/

export class WorkingHourItemDto {
  @ApiProperty({
    description: "День недели ISO: 1 — понедельник, 7 — воскресенье",
    example: 1,
    minimum: 1,
    maximum: 7,
  })
  @IsInt()
  @Min(1)
  @Max(7)
  weekday: number

  @ApiProperty({
    description: "Начало смены, ЧЧ:мм по UTC",
    example: "09:00",
  })
  @IsString()
  @Matches(CLOCK)
  startTime: string

  @ApiProperty({
    description: "Конец смены, ЧЧ:мм по UTC",
    example: "18:00",
  })
  @IsString()
  @Matches(CLOCK)
  endTime: string
}

export class ReplaceWorkingHoursDto {
  @ApiProperty({
    description:
      "Полное расписание. Одна смена на день. Пустой список снимает все смены",
    type: WorkingHourItemDto,
    isArray: true,
  })
  @IsArray()
  @ArrayMaxSize(7)
  @ValidateNested({ each: true })
  @Type(() => WorkingHourItemDto)
  hours: WorkingHourItemDto[]
}
