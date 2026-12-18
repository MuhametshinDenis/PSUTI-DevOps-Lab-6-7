import { ApiProperty } from "@nestjs/swagger"

export class HealthResponseDto {
  @ApiProperty({ description: "Состояние API", example: "ok" })
  status: "ok"
}
