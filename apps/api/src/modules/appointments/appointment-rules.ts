import { BadRequestException, ForbiddenException } from "@nestjs/common"
import { AppointmentStatus, Role, type Role as UserRole } from "@repo/database"
import {
  isSameUtcDay,
  isoWeekday,
  minutesOfDay,
} from "../../common/utils/time.js"

const transitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  [AppointmentStatus.PENDING]: [
    AppointmentStatus.CONFIRMED,
    AppointmentStatus.CANCELLED,
  ],
  [AppointmentStatus.CONFIRMED]: [
    AppointmentStatus.COMPLETED,
    AppointmentStatus.CANCELLED,
  ],
  [AppointmentStatus.CANCELLED]: [],
  [AppointmentStatus.COMPLETED]: [],
}

export function assertWithinShift(data: {
  startsAt: Date
  endsAt: Date
  workingHours: { weekday: number; startTime: Date; endTime: Date }[]
}) {
  if (!isSameUtcDay(data.startsAt, data.endsAt)) {
    throw new BadRequestException(
      "Запись должна начинаться и заканчиваться в один день UTC"
    )
  }

  const weekday = isoWeekday(data.startsAt)
  const shift = data.workingHours.find((hour) => hour.weekday === weekday)

  if (!shift) {
    throw new BadRequestException("Мастер не работает в этот день")
  }

  const start = minutesOfDay(data.startsAt)
  const end = minutesOfDay(data.endsAt)
  const shiftStart = minutesOfDay(shift.startTime)
  const shiftEnd = minutesOfDay(shift.endTime)

  if (start < shiftStart || end > shiftEnd) {
    throw new BadRequestException("Запись выходит за пределы смены мастера")
  }
}

export function assertStatusTransition(
  from: AppointmentStatus,
  to: AppointmentStatus
) {
  if (!transitions[from].includes(to)) {
    throw new BadRequestException("Недопустимый переход статуса")
  }
}

export function assertCanSetStatus(data: {
  actor: { id: number; role: UserRole }
  appointment: { clientId: number; barberUserId: number }
  next: AppointmentStatus
}) {
  const { actor, appointment, next } = data

  if (actor.role === Role.ADMIN) {
    return
  }

  if (
    next === AppointmentStatus.CANCELLED &&
    actor.id === appointment.clientId
  ) {
    return
  }

  const isBarber = actor.id === appointment.barberUserId
  const barberStatus =
    next === AppointmentStatus.CONFIRMED ||
    next === AppointmentStatus.COMPLETED ||
    next === AppointmentStatus.CANCELLED

  if (isBarber && barberStatus) {
    return
  }

  throw new ForbiddenException("Недостаточно прав для смены статуса")
}
