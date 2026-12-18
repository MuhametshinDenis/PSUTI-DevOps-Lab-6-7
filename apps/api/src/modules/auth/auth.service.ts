import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { hash, verify } from "../../common/utils/hashing.js"
import { isUniqueConflict } from "../../common/utils/prisma-error.js"
import { AuthTokenService } from "../../common/auth/auth-token.service.js"
import { UserMapper } from "../users/mappers/user.mapper.js"
import { UsersRepository } from "../users/repositories/users.repository.js"
import { AuthResponseDto } from "./dtos/auth-response.dto.js"
import { LoginDto } from "./dtos/login.dto.js"
import { RegisterDto } from "./dtos/register.dto.js"

const INVALID_CREDENTIALS = "Неверный email или пароль"

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly authTokenService: AuthTokenService
  ) {}

  public async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase()
    const existing = await this.usersRepository.findByEmail(email)

    if (existing) {
      throw new ConflictException(
        "Пользователь с таким email уже зарегистрирован"
      )
    }

    const passwordHash = await hash({ plainText: dto.password })

    try {
      const user = await this.usersRepository.create({
        email,
        passwordHash,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone: dto.phone?.trim() || null,
      })

      return this.toAuthResponse(user.id, user)
    } catch (error) {
      if (isUniqueConflict(error, "email")) {
        throw new ConflictException(
          "Пользователь с таким email уже зарегистрирован"
        )
      }

      if (isUniqueConflict(error, "phone")) {
        throw new ConflictException("Телефон уже используется")
      }

      throw error
    }
  }

  public async login(dto: LoginDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase()
    const user = await this.usersRepository.findByEmail(email)

    if (!user) {
      throw new UnauthorizedException(INVALID_CREDENTIALS)
    }

    const isValid = await verify({
      hash: user.passwordHash,
      plainText: dto.password,
    })

    if (!isValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS)
    }

    return this.toAuthResponse(user.id, user)
  }

  public async me(userId: number) {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new UnauthorizedException("Пользователь не найден")
    }

    return UserMapper.toResponse(user)
  }

  private toAuthResponse(
    userId: number,
    user: Parameters<typeof UserMapper.toResponse>[0]
  ): AuthResponseDto {
    return {
      user: UserMapper.toResponse(user),
      accessToken: this.authTokenService.sign(userId),
    }
  }
}
