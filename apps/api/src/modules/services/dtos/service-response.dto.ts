import { ApiProperty } from "@nestjs/swagger"

export class ServiceResponseDto {
  @ApiProperty({ description: "Идентификатор услуги", example: 1 })
  id: number

  @ApiProperty({ description: "Название", example: "Мужская стрижка" })
  name: string

  @ApiProperty({
    description: "Описание",
    example: "Стрижка машинкой и ножницами",
    nullable: true,
  })
  description: string | null

  @ApiProperty({ description: "Длительность в минутах", example: 60 })
  durationMinutes: number

  @ApiProperty({
    description: "Цена с двумя знаками после запятой",
    example: "1500.00",
  })
  price: string

  @ApiProperty({
    description: "Можно ли записаться на услугу",
    example: true,
  })
  isActive: boolean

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
