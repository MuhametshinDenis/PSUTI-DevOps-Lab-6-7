import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common"
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger"
import { Role } from "@repo/database"
import { Roles } from "../../common/auth/roles.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import {
  ApiNotFound,
  ApiProtected,
} from "../../common/swagger/api.decorators.js"
import { UserResponseDto } from "./dtos/user-response.dto.js"
import { UsersService } from "./users.service.js"

@ApiTags(SWAGGER_TAGS.USERS)
@ApiProtected()
@Roles(Role.ADMIN)
@Controller(ROUTES.USERS)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({
    summary: "Список пользователей",
    description: "Доступно только администратору. Пароль в ответ не входит.",
  })
  @ApiOkResponse({
    description: "Все пользователи",
    type: UserResponseDto,
    isArray: true,
  })
  public findAll(): Promise<UserResponseDto[]> {
    return this.usersService.findAll()
  }

  @Get(":id")
  @ApiOperation({
    summary: "Пользователь по идентификатору",
    description: "Доступно только администратору.",
  })
  @ApiOkResponse({ description: "Пользователь найден", type: UserResponseDto })
  @ApiNotFound("Пользователь не найден")
  public findOne(
    @Param("id", ParseIntPipe) id: number
  ): Promise<UserResponseDto> {
    return this.usersService.findByIdOrThrow(id)
  }
}
