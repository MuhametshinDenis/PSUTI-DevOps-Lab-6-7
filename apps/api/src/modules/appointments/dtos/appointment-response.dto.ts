import { ApiProperty } from "@nestjs/swagger"
import { AppointmentStatus } from "@repo/database"

export class AppointmentResponseDto {
  @ApiProperty({ description: "Идентификатор записи", example: 1 })
  id: number

  @ApiProperty({ description: "Идентификатор клиента", example: 3 })
  clientId: number

  @ApiProperty({ description: "Имя клиента", example: "Иван Петров" })
  clientName: string

  @ApiProperty({ description: "Идентификатор мастера", example: 1 })
  barberId: number

  @ApiProperty({ description: "Имя мастера", example: "Алексей Смирнов" })
  barberName: string

  @ApiProperty({ description: "Идентификатор услуги", example: 1 })
  serviceId: number

  @ApiProperty({ description: "Название услуги", example: "Мужская стрижка" })
  serviceName: string

  @ApiProperty({
    description: "Начало записи, UTC",
    type: String,
    format: "date-time",
  })
  startsAt: Date

  @ApiProperty({
    description: "Конец записи, UTC. Равен началу плюс длительность услуги",
    type: String,
    format: "date-time",
  })
  endsAt: Date

  @ApiProperty({
    description: "Статус записи",
    enum: Object.values(AppointmentStatus),
    example: AppointmentStatus.PENDING,
  })
  status: AppointmentStatus

  @ApiProperty({
    description: "Комментарий клиента",
    example: "Короче по бокам",
    nullable: true,
  })
  note: string | null

  @ApiProperty({ description: "Цена услуги", example: "1500.00" })
  price: string

  @ApiProperty({ description: "Длительность услуги в минутах", example: 60 })
  durationMinutes: number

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
