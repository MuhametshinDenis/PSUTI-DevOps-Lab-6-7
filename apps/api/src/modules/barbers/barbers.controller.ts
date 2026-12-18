import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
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
import { CurrentUser } from "../../common/auth/current-user.decorator.js"
import { Public } from "../../common/auth/public.decorator.js"
import { Roles } from "../../common/auth/roles.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import {
  ApiBadRequest,
  ApiConflict,
  ApiNotFound,
  ApiProtected,
} from "../../common/swagger/api.decorators.js"
import { BarbersService } from "./barbers.service.js"
import { BarberResponseDto } from "./dtos/barber-response.dto.js"
import { CreateBarberDto } from "./dtos/create-barber.dto.js"
import { ReplaceWorkingHoursDto } from "./dtos/replace-working-hours.dto.js"
import { SetBarberServicesDto } from "./dtos/set-barber-services.dto.js"
import { UpdateBarberDto } from "./dtos/update-barber.dto.js"

@ApiTags(SWAGGER_TAGS.BARBERS)
@Controller(ROUTES.BARBERS)
export class BarbersController {
  constructor(private readonly barbersService: BarbersService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: "Список мастеров",
    description:
      "Без токена и для клиента или мастера возвращаются только те, кто принимает записи. Администратор видит всех. В ответе имя, услуги и смены.",
  })
  @ApiOkResponse({
    description: "Список мастеров",
    type: BarberResponseDto,
    isArray: true,
  })
  public list(@Req() request: Request): Promise<BarberResponseDto[]> {
    return this.barbersService.list(request.user)
  }

  @Public()
  @Get(":id")
  @ApiOperation({ summary: "Мастер по идентификатору" })
  @ApiOkResponse({ description: "Мастер найден", type: BarberResponseDto })
  @ApiNotFound("Мастер не найден")
  public findOne(
    @Param("id", ParseIntPipe) id: number
  ): Promise<BarberResponseDto> {
    return this.barbersService.findByIdOrThrow(id)
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiProtected()
  @ApiOperation({
    summary: "Назначить пользователя мастером",
    description:
      "Создаёт профиль мастера и меняет роль пользователя на barber. Администратора назначить нельзя.",
  })
  @ApiCreatedResponse({
    description: "Профиль мастера создан",
    type: BarberResponseDto,
  })
  @ApiBadRequest("Пользователь является администратором")
  @ApiNotFound("Пользователь не найден")
  @ApiConflict("Профиль мастера уже существует")
  public create(@Body() dto: CreateBarberDto): Promise<BarberResponseDto> {
    return this.barbersService.create(dto)
  }

  @Patch(":id")
  @Roles(Role.ADMIN, Role.BARBER)
  @ApiProtected()
  @ApiOperation({
    summary: "Изменить профиль мастера",
    description:
      "Администратор меняет любого мастера. Мастер меняет только свой профиль.",
  })
  @ApiOkResponse({ description: "Профиль обновлён", type: BarberResponseDto })
  @ApiBadRequest("Поля не прошли проверку")
  @ApiNotFound("Мастер не найден")
  public update(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: UpdateBarberDto
  ): Promise<BarberResponseDto> {
    return this.barbersService.update(id, actor, dto)
  }

  @Put(":id/working-hours")
  @Roles(Role.ADMIN, Role.BARBER)
  @ApiProtected()
  @ApiOperation({
    summary: "Заменить расписание мастера",
    description:
      "Полностью заменяет смены. Один день — одна смена. Время указывается в UTC, формат ЧЧ:мм.",
  })
  @ApiOkResponse({
    description: "Расписание сохранено",
    type: BarberResponseDto,
  })
  @ApiBadRequest("Смена пересекает себя или день указан дважды")
  @ApiNotFound("Мастер не найден")
  public replaceWorkingHours(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: ReplaceWorkingHoursDto
  ): Promise<BarberResponseDto> {
    return this.barbersService.replaceWorkingHours(id, actor, dto)
  }

  @Put(":id/services")
  @Roles(Role.ADMIN, Role.BARBER)
  @ApiProtected()
  @ApiOperation({
    summary: "Заменить услуги мастера",
    description: "Полностью заменяет набор услуг, которые оказывает мастер.",
  })
  @ApiOkResponse({ description: "Услуги сохранены", type: BarberResponseDto })
  @ApiBadRequest("Услуга не существует или указана дважды")
  @ApiNotFound("Мастер не найден")
  public replaceServices(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: SetBarberServicesDto
  ): Promise<BarberResponseDto> {
    return this.barbersService.replaceServices(id, actor, dto)
  }
}
