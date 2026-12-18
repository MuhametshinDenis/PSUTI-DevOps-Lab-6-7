import { Injectable, NotFoundException } from "@nestjs/common"
import { UserResponseDto } from "./dtos/user-response.dto.js"
import { UserMapper } from "./mappers/user.mapper.js"
import { UsersRepository } from "./repositories/users.repository.js"

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  public async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll()
    return users.map((user) => UserMapper.toResponse(user))
  }

  public async findByIdOrThrow(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id)

    if (!user) {
      throw new NotFoundException(`Пользователь ${id} не найден`)
    }

    return UserMapper.toResponse(user)
  }
}
