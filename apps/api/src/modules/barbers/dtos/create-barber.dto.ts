import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator"

export class CreateBarberDto {
  @ApiProperty({
    description: "Идентификатор пользователя, которого назначают мастером",
    example: 2,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId: number

  @ApiPropertyOptional({
    description: "Короткое описание мастера",
    example: "Классические стрижки и бритьё",
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string
}
