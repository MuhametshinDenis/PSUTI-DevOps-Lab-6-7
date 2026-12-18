import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common"
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger"
import { CurrentUser } from "../../common/auth/current-user.decorator.js"
import { Public } from "../../common/auth/public.decorator.js"
import { ROUTES } from "../../common/constants/routes.js"
import { SWAGGER_TAGS } from "../../common/constants/swagger-tags.js"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import { ApiUnauthorizedResponse } from "@nestjs/swagger"
import {
  ApiBadRequest,
  ApiConflict,
  ApiProtected,
} from "../../common/swagger/api.decorators.js"
import { ApiErrorDto } from "../../common/swagger/api-error.dto.js"
import { UserResponseDto } from "../users/dtos/user-response.dto.js"
import { AuthService } from "./auth.service.js"
import { AuthResponseDto } from "./dtos/auth-response.dto.js"
import { LoginDto } from "./dtos/login.dto.js"
import { RegisterDto } from "./dtos/register.dto.js"

@ApiTags(SWAGGER_TAGS.AUTH)
@Controller(ROUTES.AUTH)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("register")
  @ApiOperation({
    summary: "Регистрация клиента",
    description:
      "Создаёт пользователя с ролью client. Пароль сохраняется как хэш Argon2. В ответе токен доступа.",
  })
  @ApiCreatedResponse({
    description: "Пользователь создан",
    type: AuthResponseDto,
  })
  @ApiBadRequest("Email, пароль или имя не прошли проверку")
  @ApiConflict("Email или телефон уже заняты")
  public register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(dto)
  }

  @Public()
  @Post("login")
  @HttpCode(200)
  @ApiOperation({
    summary: "Вход",
    description:
      "Проверяет email и пароль. При успехе возвращает профиль и новый токен доступа.",
  })
  @ApiOkResponse({ description: "Вход выполнен", type: AuthResponseDto })
  @ApiBadRequest("Некорректное тело запроса")
  @ApiUnauthorizedResponse({
    description: "Неверный email или пароль",
    type: ApiErrorDto,
  })
  public login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto)
  }

  @Get("me")
  @ApiProtected()
  @ApiOperation({
    summary: "Текущий пользователь",
    description: "Возвращает профиль по токену из заголовка Authorization.",
  })
  @ApiOkResponse({
    description: "Профиль текущего пользователя",
    type: UserResponseDto,
  })
  public me(@CurrentUser() user: AuthenticatedUser): Promise<UserResponseDto> {
    return this.authService.me(user.id)
  }
}
