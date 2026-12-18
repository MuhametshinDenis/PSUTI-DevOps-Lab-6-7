import { ApiProperty } from "@nestjs/swagger"
import { AppointmentStatus } from "@repo/database"
import { IsEnum } from "class-validator"

export class UpdateAppointmentStatusDto {
  @ApiProperty({
    description:
      "Новый статус. pending → confirmed или cancelled. confirmed → completed или cancelled",
    enum: Object.values(AppointmentStatus),
    example: AppointmentStatus.CONFIRMED,
  })
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus
}
