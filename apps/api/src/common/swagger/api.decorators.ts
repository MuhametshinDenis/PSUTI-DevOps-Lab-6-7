import { applyDecorators } from "@nestjs/common"
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger"
import { ApiErrorDto } from "./api-error.dto.js"

function error(description: string) {
  return {
    description,
    type: ApiErrorDto,
  }
}

export function ApiProtected() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiUnauthorizedResponse(error("Нет токена или токен недействителен")),
    ApiForbiddenResponse(error("Недостаточно прав"))
  )
}

export function ApiBadRequest(
  description = "Ошибка валидации или правила записи"
) {
  return ApiBadRequestResponse(error(description))
}

export function ApiNotFound(description: string) {
  return ApiNotFoundResponse(error(description))
}

export function ApiConflict(description: string) {
  return ApiConflictResponse(error(description))
}
