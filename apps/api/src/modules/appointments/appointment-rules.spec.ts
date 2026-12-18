import { BadRequestException, ForbiddenException } from "@nestjs/common"
import { AppointmentStatus, Role } from "@repo/database"
import {
  assertCanSetStatus,
  assertStatusTransition,
  assertWithinShift,
} from "./appointment-rules.js"

const shift = {
  weekday: 1,
  startTime: new Date(Date.UTC(1970, 0, 1, 9, 0)),
  endTime: new Date(Date.UTC(1970, 0, 1, 18, 0)),
}

describe("правила записи", () => {
  it("принимает слот внутри смены", () => {
    expect(() =>
      assertWithinShift({
        startsAt: new Date("2026-12-21T10:00:00.000Z"),
        endsAt: new Date("2026-12-21T11:00:00.000Z"),
        workingHours: [shift],
      })
    ).not.toThrow()
  })

  it("отклоняет время вне смены", () => {
    expect(() =>
      assertWithinShift({
        startsAt: new Date("2026-12-21T08:00:00.000Z"),
        endsAt: new Date("2026-12-21T09:00:00.000Z"),
        workingHours: [shift],
      })
    ).toThrow(BadRequestException)
  })

  it("не даёт подтвердить запись клиенту", () => {
    expect(() =>
      assertCanSetStatus({
        actor: { id: 3, role: Role.CLIENT },
        appointment: { clientId: 3, barberUserId: 2 },
        next: AppointmentStatus.CONFIRMED,
      })
    ).toThrow(ForbiddenException)
  })

  it("даёт мастеру подтвердить свою запись", () => {
    expect(() =>
      assertCanSetStatus({
        actor: { id: 2, role: Role.BARBER },
        appointment: { clientId: 3, barberUserId: 2 },
        next: AppointmentStatus.CONFIRMED,
      })
    ).not.toThrow()
  })

  it("не даёт завершить ещё не подтверждённую запись", () => {
    expect(() =>
      assertStatusTransition(
        AppointmentStatus.PENDING,
        AppointmentStatus.COMPLETED
      )
    ).toThrow(BadRequestException)
  })
})
