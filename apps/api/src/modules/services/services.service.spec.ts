import { NotFoundException } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import { Role, type Service } from "@repo/database"
import { ServicesRepository } from "./repositories/services.repository.js"
import { ServicesService } from "./services.service.js"

function service(overrides: Partial<Service> = {}): Service {
  return {
    id: 1,
    name: "Стрижка",
    description: "Классическая",
    durationMinutes: 60,
    price: { toFixed: () => "1500.00" } as Service["price"],
    isActive: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  }
}

describe("ServicesService", () => {
  const repository = {
    create: vi.fn(),
    update: vi.fn(),
    findById: vi.fn(),
    findMany: vi.fn(),
  }

  let services: ServicesService

  beforeEach(async () => {
    vi.clearAllMocks()

    const module = await Test.createTestingModule({
      providers: [
        ServicesService,
        { provide: ServicesRepository, useValue: repository },
      ],
    }).compile()

    services = module.get(ServicesService)
  })

  it("создаёт услугу и отдаёт цену строкой", async () => {
    repository.create.mockResolvedValue(service())

    const created = await services.create({
      name: "  Стрижка  ",
      description: "  Классическая  ",
      durationMinutes: 60,
      price: 1500,
    })

    expect(repository.create).toHaveBeenCalledWith({
      name: "Стрижка",
      description: "Классическая",
      durationMinutes: 60,
      price: "1500.00",
    })
    expect(created).toMatchObject({
      id: 1,
      name: "Стрижка",
      price: "1500.00",
    })
  })

  it("бросает 404, если услуги нет", async () => {
    repository.findById.mockResolvedValue(null)

    await expect(services.findByIdOrThrow(9)).rejects.toBeInstanceOf(
      NotFoundException
    )
  })

  it("клиенту показывает только активные услуги", async () => {
    repository.findMany.mockResolvedValue([service()])

    await services.list({ id: 3, role: Role.CLIENT })

    expect(repository.findMany).toHaveBeenCalledWith(true)
  })

  it("администратору показывает и скрытые услуги", async () => {
    repository.findMany.mockResolvedValue([])

    await services.list({ id: 1, role: Role.ADMIN })

    expect(repository.findMany).toHaveBeenCalledWith(false)
  })
})
