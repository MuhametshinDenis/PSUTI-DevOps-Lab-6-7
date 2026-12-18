import { Logger, ValidationPipe } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import { AppModule } from "./app.module.js"
import { SWAGGER_TAGS } from "./common/constants/swagger-tags.js"
import { parseArray } from "./common/utils/parse-array.js"
import { parseBoolean } from "./common/utils/parse-boolean.js"

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const logger = new Logger("Bootstrap")

  app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      })
  )

  app.enableShutdownHooks(["SIGINT", "SIGTERM", "SIGHUP"])

  const config = app.get(ConfigService)
  const port = config.getOrThrow<number>("app.port")

  app.enableCors({
    origin: parseArray({
      value: config.getOrThrow("cors.origin"),
    }),
    credentials: parseBoolean({
      value: config.getOrThrow<string>("cors.credentials"),
    }),
  })

  const documentBuilder = new DocumentBuilder()
      .setTitle("BarberBook")
      .setDescription(
          "API записи клиентов к мастерам. Время передаётся в UTC. Защищённые методы требуют заголовок Authorization: Bearer <accessToken>. Токен выдают POST /v1/auth/register и POST /v1/auth/login."
      )
      .setVersion("1.0")
      .addTag(SWAGGER_TAGS.AUTH)
      .addTag(SWAGGER_TAGS.USERS)
      .addTag(SWAGGER_TAGS.BARBERS)
      .addTag(SWAGGER_TAGS.SERVICES)
      .addTag(SWAGGER_TAGS.APPOINTMENTS)
      .addTag(SWAGGER_TAGS.HEALTH)
      .addBearerAuth({
        type: "http",
        scheme: "bearer",
        bearerFormat: "opaque",
        description:
            "Токен из POST /v1/auth/login или POST /v1/auth/register. Заголовок: Authorization: Bearer <token>",
      })
      .build()

  const documentFactory = () =>
      SwaggerModule.createDocument(app, documentBuilder)

  SwaggerModule.setup("api/docs", app, documentFactory, {
    jsonDocumentUrl: "api/docs/json",
  })

  logger.log(`Application started on ${port}`)
  logger.log(`Swagger: http://localhost:${port}/api/docs`)

  await app.listen(port)
}

await bootstrap()