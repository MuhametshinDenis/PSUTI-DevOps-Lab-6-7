import { Transactional } from "@nestjs-cls/transactional"
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { Role } from "@repo/database"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import { isUniqueConflict } from "../../common/utils/prisma-error.js"
import { BarbersRepository } from "../barbers/repositories/barbers.repository.js"
import { ServicesRepository } from "../services/repositories/services.repository.js"
import {
  assertCanSetStatus,
  assertStatusTransition,
  assertWithinShift,
} from "./appointment-rules.js"
import { AppointmentResponseDto } from "./dtos/appointment-response.dto.js"
import { CreateAppointmentDto } from "./dtos/create-appointment.dto.js"
import { ListAppointmentsQueryDto } from "./dtos/list-appointments-query.dto.js"
import { UpdateAppointmentStatusDto } from "./dtos/update-appointment-status.dto.js"
import { AppointmentMapper } from "./mappers/appointment.mapper.js"
import {
  AppointmentsRepository,
  type AppointmentDetails,
} from "./repositories/appointments.repository.js"

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly appointmentsRepository: AppointmentsRepository,
    private readonly barbersRepository: BarbersRepository,
    private readonly servicesRepository: ServicesRepository
  ) {}

  @Transactional()
  public async create(
    actor: AuthenticatedUser,
    dto: CreateAppointmentDto
  ): Promise<AppointmentResponseDto> {
    const startsAt = new Date(dto.startsAt)

    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException("Некорректная дата начала")
    }

    if (startsAt.getTime() <= Date.now()) {
      throw new BadRequestException("Нельзя записаться на прошедшее время")
    }

    const barber = await this.barbersRepository.findById(dto.barberId)

    if (!barber) {
      throw new NotFoundException(`Мастер ${dto.barberId} не найден`)
    }

    if (!barber.isActive) {
      throw new BadRequestException("Мастер не принимает записи")
    }

    const service = await this.servicesRepository.findById(dto.serviceId)

    if (!service) {
      throw new NotFoundException(`Услуга ${dto.serviceId} не найдена`)
    }

    if (!service.isActive) {
      throw new BadRequestException("Услуга недоступна")
    }

    const offersService = barber.services.some(
      (item) => item.serviceId === service.id
    )

    if (!offersService) {
      throw new BadRequestException("Мастер не оказывает эту услугу")
    }

    const endsAt = new Date(
      startsAt.getTime() + service.durationMinutes * 60_000
    )
    assertWithinShift({
      startsAt,
      endsAt,
      workingHours: barber.workingHours,
    })

    const overlap = await this.appointmentsRepository.findOverlap({
      barberId: barber.id,
      startsAt,
      endsAt,
    })

    if (overlap) {
      throw new ConflictException("Это время уже занято")
    }

    try {
      const created = await this.appointmentsRepository.create({
        clientId: actor.id,
        barberId: barber.id,
        serviceId: service.id,
        startsAt,
        endsAt,
        note: dto.note?.trim() || null,
      })

      return AppointmentMapper.toResponse(created)
    } catch (error) {
      if (
        isUniqueConflict(error, "starts_at") ||
        isUniqueConflict(error, "barberId")
      ) {
        throw new ConflictException("Это время уже занято")
      }

      throw error
    }
  }

  public async list(
    actor: AuthenticatedUser,
    query: ListAppointmentsQueryDto
  ): Promise<AppointmentResponseDto[]> {
    if (actor.role === Role.ADMIN) {
      const appointments = await this.appointmentsRepository.findMany({
        status: query.status,
        barberId: query.barberId,
        clientId: query.clientId,
      })
      return appointments.map((item) => AppointmentMapper.toResponse(item))
    }

    if (actor.role === Role.BARBER) {
      const profile = await this.barbersRepository.findByUserId(actor.id)

      if (!profile) {
        return []
      }

      const appointments = await this.appointmentsRepository.findMany({
        barberId: profile.id,
        status: query.status,
      })
      return appointments.map((item) => AppointmentMapper.toResponse(item))
    }

    const appointments = await this.appointmentsRepository.findMany({
      clientId: actor.id,
      status: query.status,
    })
    return appointments.map((item) => AppointmentMapper.toResponse(item))
  }

  public async findById(
    actor: AuthenticatedUser,
    id: number
  ): Promise<AppointmentResponseDto> {
    const appointment = await this.getVisibleOrThrow(actor, id)
    return AppointmentMapper.toResponse(appointment)
  }

  @Transactional()
  public async updateStatus(
    actor: AuthenticatedUser,
    id: number,
    dto: UpdateAppointmentStatusDto
  ): Promise<AppointmentResponseDto> {
    const appointment = await this.getVisibleOrThrow(actor, id)
    assertStatusTransition(appointment.status, dto.status)
    assertCanSetStatus({
      actor,
      appointment: {
        clientId: appointment.clientId,
        barberUserId: appointment.barber.userId,
      },
      next: dto.status,
    })

    const updated = await this.appointmentsRepository.updateStatus(
      id,
      dto.status
    )
    return AppointmentMapper.toResponse(updated)
  }

  private async getVisibleOrThrow(
    actor: AuthenticatedUser,
    id: number
  ): Promise<AppointmentDetails> {
    const appointment = await this.appointmentsRepository.findById(id)

    if (!appointment || !this.canSee(actor, appointment)) {
      throw new NotFoundException(`Запись ${id} не найдена`)
    }

    return appointment
  }

  private canSee(
    actor: AuthenticatedUser,
    appointment: AppointmentDetails
  ): boolean {
    if (actor.role === Role.ADMIN) {
      return true
    }

    if (appointment.clientId === actor.id) {
      return true
    }

    return actor.role === Role.BARBER && appointment.barber.userId === actor.id
  }
}
