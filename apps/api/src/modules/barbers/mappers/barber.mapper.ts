import { formatClock } from "../../../common/utils/time.js"
import { BarberResponseDto } from "../dtos/barber-response.dto.js"
import type { BarberDetails } from "../repositories/barbers.repository.js"

export class BarberMapper {
  public static toResponse(barber: BarberDetails): BarberResponseDto {
    return {
      id: barber.id,
      userId: barber.userId,
      firstName: barber.user.firstName,
      lastName: barber.user.lastName,
      bio: barber.bio,
      isActive: barber.isActive,
      serviceIds: barber.services.map((item) => item.serviceId),
      workingHours: barber.workingHours.map((hour) => ({
        weekday: hour.weekday,
        startTime: formatClock(hour.startTime),
        endTime: formatClock(hour.endTime),
      })),
      createdAt: barber.createdAt,
      updatedAt: barber.updatedAt,
    }
  }
}
