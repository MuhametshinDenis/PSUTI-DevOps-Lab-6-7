import { ApiProperty } from "@nestjs/swagger"

export class ApiErrorDto {
  @ApiProperty({
    description: "HTTP-код ошибки",
    example: 400,
  })
  statusCode: number

  @ApiProperty({
    description: "Текст ошибки или список ошибок валидации",
    oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
    example: "Некорректные данные",
  })
  message: string | string[]

  @ApiProperty({
    description: "Краткое имя HTTP-ошибки",
    example: "Bad Request",
  })
  error: string
}
