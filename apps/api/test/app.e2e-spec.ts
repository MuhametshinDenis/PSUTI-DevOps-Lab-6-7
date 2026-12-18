import { INestApplication, ValidationPipe } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { App } from "supertest/types"
import { HealthController } from "../src/modules/health/health.controller.js"
import { RegisterDto } from "../src/modules/auth/dtos/register.dto.js"
import { Body, Controller, Post } from "@nestjs/common"

@Controller("v1/auth")
class RegisterProbeController {
  @Post("register")
  public register(@Body() dto: RegisterDto) {
    return { email: dto.email }
  }
}

describe("публичные маршруты", () => {
  let app: INestApplication<App>

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      controllers: [HealthController, RegisterProbeController],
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

  it("GET /v1/health отвечает ok", () => {
    return request(app.getHttpServer())
      .get("/v1/health")
      .expect(200)
      .expect({ status: "ok" })
  })

  it("POST /v1/auth/register отклоняет пустое тело", () => {
    return request(app.getHttpServer())
      .post("/v1/auth/register")
      .send({})
      .expect(400)
  })

  afterEach(async () => {
    await app.close()
  })
})
