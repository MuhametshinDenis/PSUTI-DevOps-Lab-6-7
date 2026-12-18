import { Transactional } from "@nestjs-cls/transactional"
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { Role } from "@repo/database"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import { clockToTimeDate, minutesFromClock } from "../../common/utils/time.js"
import { ServicesRepository } from "../services/repositories/services.repository.js"
import { UsersRepository } from "../users/repositories/users.repository.js"
import { BarberResponseDto } from "./dtos/barber-response.dto.js"
import { CreateBarberDto } from "./dtos/create-barber.dto.js"
import { ReplaceWorkingHoursDto } from "./dtos/replace-working-hours.dto.js"
import { SetBarberServicesDto } from "./dtos/set-barber-services.dto.js"
import { UpdateBarberDto } from "./dtos/update-barber.dto.js"
import { BarberMapper } from "./mappers/barber.mapper.js"
import {
  BarbersRepository,
  type BarberDetails,
} from "./repositories/barbers.repository.js"

@Injectable()
export class BarbersService {
  constructor(
    private readonly barbersRepository: BarbersRepository,
    private readonly usersRepository: UsersRepository,
    private readonly servicesRepository: ServicesRepository
  ) {}

  @Transactional()
  public async create(dto: CreateBarberDto): Promise<BarberResponseDto> {
    const user = await this.usersRepository.findById(dto.userId)

    if (!user) {
      throw new NotFoundException(`Пользователь ${dto.userId} не найден`)
    }

    if (user.role === Role.ADMIN) {
      throw new BadRequestException("Администратора нельзя назначить мастером")
    }

    const existing = await this.barbersRepository.findByUserId(user.id)

    if (existing) {
      throw new ConflictException("У пользователя уже есть профиль мастера")
    }

    await this.usersRepository.updateRole(user.id, Role.BARBER)
    const barber = await this.barbersRepository.create({
      userId: user.id,
      bio: dto.bio?.trim() || null,
    })

    return BarberMapper.toResponse(barber)
  }

  public async list(actor?: AuthenticatedUser): Promise<BarberResponseDto[]> {
    const activeOnly = actor?.role !== Role.ADMIN
    const barbers = await this.barbersRepository.findMany(activeOnly)
    return barbers.map((barber) => BarberMapper.toResponse(barber))
  }

  public async findByIdOrThrow(id: number): Promise<BarberResponseDto> {
    const barber = await this.getOrThrow(id)
    return BarberMapper.toResponse(barber)
  }

  @Transactional()
  public async update(
    id: number,
    actor: AuthenticatedUser,
    dto: UpdateBarberDto
  ): Promise<BarberResponseDto> {
    const barber = await this.getOrThrow(id)
    this.assertCanManage(actor, barber)

    const updated = await this.barbersRepository.update(id, {
      ...(dto.bio !== undefined && { bio: dto.bio.trim() || null }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    })

    return BarberMapper.toResponse(updated)
  }

  @Transactional()
  public async replaceWorkingHours(
    id: number,
    actor: AuthenticatedUser,
    dto: ReplaceWorkingHoursDto
  ): Promise<BarberResponseDto> {
    const barber = await this.getOrThrow(id)
    this.assertCanManage(actor, barber)
    this.assertHours(dto)

    const updated = await this.barbersRepository.replaceWorkingHours(
      id,
      dto.hours.map((hour) => ({
        weekday: hour.weekday,
        startTime: clockToTimeDate(hour.startTime),
        endTime: clockToTimeDate(hour.endTime),
      }))
    )

    return BarberMapper.toResponse(updated)
  }

  @Transactional()
  public async replaceServices(
    id: number,
    actor: AuthenticatedUser,
    dto: SetBarberServicesDto
  ): Promise<BarberResponseDto> {
    const barber = await this.getOrThrow(id)
    this.assertCanManage(actor, barber)

    const uniqueIds = new Set(dto.serviceIds)

    if (uniqueIds.size !== dto.serviceIds.length) {
      throw new BadRequestException("Услуга указана дважды")
    }

    if (uniqueIds.size > 0) {
      const services = await this.servicesRepository.findManyByIds([
        ...uniqueIds,
      ])

      if (services.length !== uniqueIds.size) {
        throw new BadRequestException("Указана несуществующая услуга")
      }
    }

    const updated = await this.barbersRepository.replaceServices(id, [
      ...uniqueIds,
    ])

    return BarberMapper.toResponse(updated)
  }

  private async getOrThrow(id: number): Promise<BarberDetails> {
    const barber = await this.barbersRepository.findById(id)

    if (!barber) {
      throw new NotFoundException(`Мастер ${id} не найден`)
    }

    return barber
  }

  private assertCanManage(actor: AuthenticatedUser, barber: BarberDetails) {
    if (actor.role === Role.ADMIN) {
      return
    }

    if (actor.role === Role.BARBER && actor.id === barber.userId) {
      return
    }

    throw new ForbiddenException("Недостаточно прав для изменения мастера")
  }

  private assertHours(dto: ReplaceWorkingHoursDto) {
    const days = new Set<number>()

    for (const hour of dto.hours) {
      if (days.has(hour.weekday)) {
        throw new BadRequestException("День недели указан дважды")
      }

      days.add(hour.weekday)

      if (minutesFromClock(hour.startTime) >= minutesFromClock(hour.endTime)) {
        throw new BadRequestException("Начало смены должно быть раньше конца")
      }
    }
  }
}
