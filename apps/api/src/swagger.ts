import { INestApplication } from "@nestjs/common"
import {
    DocumentBuilder,
    SwaggerModule,
} from "@nestjs/swagger"
import { SWAGGER_TAGS } from "./common/constants/swagger-tags.js"

export function createSwaggerDocument(app: INestApplication) {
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
                "Токен из POST /v1/auth/login или POST /v1/auth/register.",
        })
        .build()

    return SwaggerModule.createDocument(app, documentBuilder)
}