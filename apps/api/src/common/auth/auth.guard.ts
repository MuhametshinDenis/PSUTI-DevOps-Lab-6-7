import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import type { Request } from "express"
import { UsersRepository } from "../../modules/users/repositories/users.repository.js"
import { AuthTokenService } from "./auth-token.service.js"
import { IS_PUBLIC_KEY } from "./public.decorator.js"

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authTokenService: AuthTokenService,
    private readonly usersRepository: UsersRepository
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    const request = context.switchToHttp().getRequest<Request>()
    const token = this.readBearer(request)

    if (!token) {
      if (isPublic) {
        return true
      }

      throw new UnauthorizedException("Требуется токен доступа")
    }

    let userId: number

    try {
      userId = this.authTokenService.verify(token).sub
    } catch {
      if (isPublic) {
        return true
      }

      throw new UnauthorizedException("Токен доступа недействителен")
    }

    const user = await this.usersRepository.findById(userId)

    if (!user) {
      if (isPublic) {
        return true
      }

      throw new UnauthorizedException("Пользователь не найден")
    }

    request.user = {
      id: user.id,
      role: user.role,
    }

    return true
  }

  private readBearer(request: Request): string | undefined {
    const header = request.headers.authorization

    if (!header?.startsWith("Bearer ")) {
      return undefined
    }

    const token = header.slice("Bearer ".length).trim()
    return token || undefined
  }
}
