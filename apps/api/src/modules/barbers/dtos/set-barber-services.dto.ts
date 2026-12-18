import { ApiProperty } from "@nestjs/swagger"
import { IsArray, IsInt } from "class-validator"

export class SetBarberServicesDto {
  @ApiProperty({
    description:
      "Идентификаторы услуг, которые оказывает мастер. Пустой список снимает все услуги",
    example: [1, 2],
    type: Number,
    isArray: true,
  })
  @IsArray()
  @IsInt({ each: true })
  serviceIds: number[]
}
