import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import type { Role } from "@repo/database"
import type { Request } from "express"
import { ROLES_KEY } from "./roles.decorator.js"

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!roles?.length) {
      return true
    }

    const request = context.switchToHttp().getRequest<Request>()

    if (!request.user) {
      throw new UnauthorizedException("Требуется токен доступа")
    }

    if (!roles.includes(request.user.role)) {
      throw new ForbiddenException("Недостаточно прав")
    }

    return true
  }
}
