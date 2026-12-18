import { Injectable, NotFoundException } from "@nestjs/common"
import { Role } from "@repo/database"
import type { AuthenticatedUser } from "../../common/types/authenticated-user.type.js"
import { CreateServiceDto } from "./dtos/create-service.dto.js"
import { ServiceResponseDto } from "./dtos/service-response.dto.js"
import { UpdateServiceDto } from "./dtos/update-service.dto.js"
import { ServiceMapper } from "./mappers/service.mapper.js"
import { ServicesRepository } from "./repositories/services.repository.js"

@Injectable()
export class ServicesService {
  constructor(private readonly servicesRepository: ServicesRepository) {}

  public async create(dto: CreateServiceDto): Promise<ServiceResponseDto> {
    const service = await this.servicesRepository.create({
      name: dto.name.trim(),
      description: dto.description?.trim() || null,
      durationMinutes: dto.durationMinutes,
      price: dto.price.toFixed(2),
    })

    return ServiceMapper.toResponse(service)
  }

  public async update(
    id: number,
    dto: UpdateServiceDto
  ): Promise<ServiceResponseDto> {
    await this.findByIdOrThrow(id)

    const service = await this.servicesRepository.update(id, {
      ...(dto.name !== undefined && { name: dto.name.trim() }),
      ...(dto.description !== undefined && {
        description: dto.description.trim() || null,
      }),
      ...(dto.durationMinutes !== undefined && {
        durationMinutes: dto.durationMinutes,
      }),
      ...(dto.price !== undefined && { price: dto.price.toFixed(2) }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
    })

    return ServiceMapper.toResponse(service)
  }

  public async findByIdOrThrow(id: number): Promise<ServiceResponseDto> {
    const service = await this.servicesRepository.findById(id)

    if (!service) {
      throw new NotFoundException(`Услуга ${id} не найдена`)
    }

    return ServiceMapper.toResponse(service)
  }

  public async list(actor?: AuthenticatedUser): Promise<ServiceResponseDto[]> {
    const activeOnly = actor?.role !== Role.ADMIN
    const services = await this.servicesRepository.findMany(activeOnly)
    return services.map((service) => ServiceMapper.toResponse(service))
  }
}
