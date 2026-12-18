import type { Service } from "@repo/database"
import { formatPrice } from "../../../common/utils/time.js"
import { ServiceResponseDto } from "../dtos/service-response.dto.js"

export class ServiceMapper {
  public static toResponse(service: Service): ServiceResponseDto {
    return {
      id: service.id,
      name: service.name,
      description: service.description,
      durationMinutes: service.durationMinutes,
      price: formatPrice(service.price),
      isActive: service.isActive,
      createdAt: service.createdAt,
      updatedAt: service.updatedAt,
    }
  }
}
