import { formatPrice } from "../../../common/utils/time.js"
import { AppointmentResponseDto } from "../dtos/appointment-response.dto.js"
import type { AppointmentDetails } from "../repositories/appointments.repository.js"

export class AppointmentMapper {
  public static toResponse(
    appointment: AppointmentDetails
  ): AppointmentResponseDto {
    return {
      id: appointment.id,
      clientId: appointment.clientId,
      clientName: `${appointment.client.firstName} ${appointment.client.lastName}`,
      barberId: appointment.barberId,
      barberName: `${appointment.barber.user.firstName} ${appointment.barber.user.lastName}`,
      serviceId: appointment.serviceId,
      serviceName: appointment.service.name,
      startsAt: appointment.startsAt,
      endsAt: appointment.endsAt,
      status: appointment.status,
      note: appointment.note,
      price: formatPrice(appointment.service.price),
      durationMinutes: appointment.service.durationMinutes,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
    }
  }
}
