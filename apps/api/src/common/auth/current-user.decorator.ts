import { createParamDecorator, type ExecutionContext } from "@nestjs/common"
import type { Request } from "express"
import type { AuthenticatedUser } from "../types/authenticated-user.type.js"

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<Request>()

    if (!request.user) {
      throw new Error("Текущий пользователь отсутствует в запросе")
    }

    return request.user
  }
)
