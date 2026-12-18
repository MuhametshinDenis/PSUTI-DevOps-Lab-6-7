import { ApiProperty } from "@nestjs/swagger"

export class WorkingHourResponseDto {
  @ApiProperty({
    description: "День недели ISO: 1 — понедельник, 7 — воскресенье",
    example: 1,
  })
  weekday: number

  @ApiProperty({ description: "Начало смены, ЧЧ:мм UTC", example: "09:00" })
  startTime: string

  @ApiProperty({ description: "Конец смены, ЧЧ:мм UTC", example: "18:00" })
  endTime: string
}

export class BarberResponseDto {
  @ApiProperty({ description: "Идентификатор профиля мастера", example: 1 })
  id: number

  @ApiProperty({ description: "Идентификатор учётной записи", example: 2 })
  userId: number

  @ApiProperty({ description: "Имя", example: "Алексей" })
  firstName: string

  @ApiProperty({ description: "Фамилия", example: "Смирнов" })
  lastName: string

  @ApiProperty({
    description: "Описание",
    example: "Классические стрижки",
    nullable: true,
  })
  bio: string | null

  @ApiProperty({ description: "Принимает новые записи", example: true })
  isActive: boolean

  @ApiProperty({
    description: "Идентификаторы услуг мастера",
    example: [1, 2],
    type: Number,
    isArray: true,
  })
  serviceIds: number[]

  @ApiProperty({
    description: "Смены по дням недели",
    type: WorkingHourResponseDto,
    isArray: true,
  })
  workingHours: WorkingHourResponseDto[]

  @ApiProperty({
    description: "Дата создания профиля, UTC",
    type: String,
    format: "date-time",
  })
  createdAt: Date

  @ApiProperty({
    description: "Дата изменения профиля, UTC",
    type: String,
    format: "date-time",
  })
  updatedAt: Date
}
