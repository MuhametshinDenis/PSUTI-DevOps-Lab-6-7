import { Controller, Get } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import { Public } from "../../common/auth/public.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import { HealthResponseDto } from "./dtos/health-response.dto.js"

@ApiTags(SWAGGER_TAGS.HEALTH)
@Controller(ROUTES.HEALTH)
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({
    summary: "Проверка доступности",
    description:
      "Не обращается к базе. Нужен, чтобы клиент проверил адрес API.",
  })
  @ApiOkResponse({ description: "API отвечает", type: HealthResponseDto })
  public get(): HealthResponseDto {
    return { status: "ok" }
  }
}
