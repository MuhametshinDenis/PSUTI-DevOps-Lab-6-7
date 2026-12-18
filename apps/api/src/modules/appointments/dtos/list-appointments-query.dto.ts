import { ApiPropertyOptional } from "@nestjs/swagger"
import { AppointmentStatus } from "@repo/database"
import { Type } from "class-transformer"
import { IsEnum, IsInt, IsOptional, Min } from "class-validator"

export class ListAppointmentsQueryDto {
  @ApiPropertyOptional({
    description: "Фильтр по статусу",
    enum: Object.values(AppointmentStatus),
  })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus

  @ApiPropertyOptional({
    description: "Фильтр по мастеру. Учитывается только у администратора",
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  barberId?: number

  @ApiPropertyOptional({
    description: "Фильтр по клиенту. Учитывается только у администратора",
    example: 3,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  clientId?: number
}
