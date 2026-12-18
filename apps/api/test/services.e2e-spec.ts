import {
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { App } from "supertest/types"
import { ServicesController } from "../src/modules/services/services.controller.js"
import { ServicesService } from "../src/modules/services/services.service.js"

const haircut = {
  id: 1,
  name: "Стрижка",
  description: null,
  durationMinutes: 60,
  price: "1500.00",
  isActive: true,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
}

describe("услуги", () => {
  let app: INestApplication<App>

  const servicesService = {
    list: vi.fn(),
    findByIdOrThrow: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  }

  beforeEach(async () => {
    vi.clearAllMocks()
    servicesService.list.mockResolvedValue([haircut])
    servicesService.findByIdOrThrow.mockImplementation(async (id: number) => {
      if (id !== 1) {
        throw new NotFoundException(`Услуга ${id} не найдена`)
      }

      return haircut
    })
    servicesService.create.mockResolvedValue(haircut)

    const moduleFixture = await Test.createTestingModule({
      controllers: [ServicesController],
      providers: [{ provide: ServicesService, useValue: servicesService }],
    }).compile()

    app = moduleFixture.createNestApplication()
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      })
    )
    await app.init()
  })

  it("GET /v1/services возвращает список", () => {
    return request(app.getHttpServer())
      .get("/v1/services")
      .expect(200)
      .expect((response) => {
        expect(response.body).toEqual([
          expect.objectContaining({ id: 1, name: "Стрижка", price: "1500.00" }),
        ])
      })
  })

  it("GET /v1/services/1 возвращает услугу", () => {
    return request(app.getHttpServer())
      .get("/v1/services/1")
      .expect(200)
      .expect((response) => {
        expect(response.body.name).toBe("Стрижка")
      })
  })

  it("GET /v1/services/9 отвечает 404", () => {
    return request(app.getHttpServer()).get("/v1/services/9").expect(404)
  })

  it("POST /v1/services отклоняет слишком короткую длительность", () => {
    return request(app.getHttpServer())
      .post("/v1/services")
      .send({ name: "Стрижка", durationMinutes: 1, price: 1500 })
      .expect(400)
  })

  it("POST /v1/services создаёт услугу", () => {
    return request(app.getHttpServer())
      .post("/v1/services")
      .send({ name: "Стрижка", durationMinutes: 60, price: 1500 })
      .expect(201)
      .expect((response) => {
        expect(response.body.id).toBe(1)
      })
  })

  afterEach(async () => {
    await app.close()
  })
})
