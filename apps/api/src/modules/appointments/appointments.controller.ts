import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common"
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger"
import { CurrentUser } from "../../common/auth/current-user.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import {
  ApiBadRequest,
  ApiConflict,
  ApiNotFound,
  ApiProtected,
} from "../../common/swagger/api.decorators.js"
import { AppointmentsService } from "./appointments.service.js"
import { AppointmentResponseDto } from "./dtos/appointment-response.dto.js"
import { CreateAppointmentDto } from "./dtos/create-appointment.dto.js"
import { ListAppointmentsQueryDto } from "./dtos/list-appointments-query.dto.js"
import { UpdateAppointmentStatusDto } from "./dtos/update-appointment-status.dto.js"

@ApiTags(SWAGGER_TAGS.APPOINTMENTS)
@ApiProtected()
@Controller(ROUTES.APPOINTMENTS)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @ApiOperation({
    summary: "Создать запись",
    description:
      "Клиент записывается сам. Начало передаётся в UTC. Конец равен началу плюс длительность услуги. Запись должна целиком попасть в смену мастера в тот же день UTC. Услуга должна входить в набор мастера. Пересечение с другой активной записью отклоняется.",
  })
  @ApiCreatedResponse({
    description: "Запись создана",
    type: AppointmentResponseDto,
  })
  @ApiBadRequest(
    "Время в прошлом, мастер не работает, услуга недоступна или запись не входит в смену"
  )
  @ApiNotFound("Мастер или услуга не найдены")
  @ApiConflict("Это время уже занято")
  public create(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: CreateAppointmentDto
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.create(actor, dto)
  }

  @Get()
  @ApiOperation({
    summary: "Список записей",
    description:
      "Клиент видит свои записи. Мастер видит записи к себе. Администратор видит все и может фильтровать по clientId и barberId. Query-параметры: status, barberId, clientId.",
  })
  @ApiOkResponse({
    description: "Список записей",
    type: AppointmentResponseDto,
    isArray: true,
  })
  public list(
    @CurrentUser() actor: AuthenticatedUser,
    @Query() query: ListAppointmentsQueryDto
  ): Promise<AppointmentResponseDto[]> {
    return this.appointmentsService.list(actor, query)
  }

  @Get(":id")
  @ApiOperation({
    summary: "Запись по идентификатору",
    description:
      "Доступна клиенту этой записи, её мастеру и администратору. Остальным отвечает как отсутствующая.",
  })
  @ApiOkResponse({
    description: "Запись найдена",
    type: AppointmentResponseDto,
  })
  @ApiNotFound("Запись не найдена")
  public findOne(
    @CurrentUser() actor: AuthenticatedUser,
    @Param("id", ParseIntPipe) id: number
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.findById(actor, id)
  }

  @Patch(":id/status")
  @ApiOperation({
    summary: "Сменить статус записи",
    description:
      "Клиент может отменить свою запись в статусе pending или confirmed. Мастер этой записи может подтвердить, завершить или отменить её. Администратор может сделать допустимый переход. Завершённую и отменённую запись изменить нельзя.",
  })
  @ApiOkResponse({
    description: "Статус обновлён",
    type: AppointmentResponseDto,
  })
  @ApiBadRequest("Недопустимый переход статуса")
  @ApiNotFound("Запись не найдена")
  public updateStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateAppointmentStatusDto
  ): Promise<AppointmentResponseDto> {
    return this.appointmentsService.updateStatus(actor, id, dto)
  }
}
