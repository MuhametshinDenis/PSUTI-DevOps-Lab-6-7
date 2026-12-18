import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from "@nestjs/common"
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger"
import { Role } from "@repo/database"
import type { Request } from "express"
import { Public } from "../../common/auth/public.decorator.js"
import { Roles } from "../../common/auth/roles.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import {
  ApiBadRequest,
  ApiNotFound,
  ApiProtected,
} from "../../common/swagger/api.decorators.js"
import { CreateServiceDto } from "./dtos/create-service.dto.js"
import { ServiceResponseDto } from "./dtos/service-response.dto.js"
import { UpdateServiceDto } from "./dtos/update-service.dto.js"
import { ServicesService } from "./services.service.js"

@ApiTags(SWAGGER_TAGS.SERVICES)
@Controller(ROUTES.SERVICES)
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: "Список услуг",
    description:
      "Без токена и для клиента или мастера возвращаются только активные услуги. Администратор видит и скрытые.",
  })
  @ApiOkResponse({
    description: "Список услуг",
    type: ServiceResponseDto,
    isArray: true,
  })
  public list(@Req() request: Request): Promise<ServiceResponseDto[]> {
    return this.servicesService.list(request.user)
  }

  @Public()
  @Get(":id")
  @ApiOperation({
    summary: "Услуга по идентификатору",
    description: "Возвращает услугу, в том числе неактивную.",
  })
  @ApiOkResponse({ description: "Услуга найдена", type: ServiceResponseDto })
  @ApiNotFound("Услуга не найдена")
  public findOne(
    @Param("id", ParseIntPipe) id: number
  ): Promise<ServiceResponseDto> {
    return this.servicesService.findByIdOrThrow(id)
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiProtected()
  @ApiOperation({
    summary: "Создать услугу",
    description: "Доступно только администратору.",
  })
  @ApiCreatedResponse({
    description: "Услуга создана",
    type: ServiceResponseDto,
  })
  @ApiBadRequest("Название, длительность или цена не прошли проверку")
  public create(@Body() dto: CreateServiceDto): Promise<ServiceResponseDto> {
    return this.servicesService.create(dto)
  }

  @Patch(":id")
  @Roles(Role.ADMIN)
  @ApiProtected()
  @ApiOperation({
    summary: "Изменить услугу",
    description:
      "Доступно только администратору. Можно скрыть услугу флагом isActive.",
  })
  @ApiOkResponse({ description: "Услуга обновлена", type: ServiceResponseDto })
  @ApiBadRequest("Поля не прошли проверку")
  @ApiNotFound("Услуга не найдена")
  public update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateServiceDto
  ): Promise<ServiceResponseDto> {
    return this.servicesService.update(id, dto)
  }
}
