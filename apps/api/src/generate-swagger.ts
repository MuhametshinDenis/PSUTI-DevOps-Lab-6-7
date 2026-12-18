import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import { AppModule } from "./app.module.js"
import { SWAGGER_TAGS } from "./common/constants/swagger-tags.js"

async function generateSwagger() {
    const app = await NestFactory.create(AppModule, {
        logger: false,
    })

    try {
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

        const document = SwaggerModule.createDocument(app, documentBuilder)

        const outputDirectory = join(process.cwd(), "swagger")

        mkdirSync(outputDirectory, { recursive: true })

        writeFileSync(
            join(outputDirectory, "openapi.json"),
            JSON.stringify(document, null, 2)
        )

        console.log("OpenAPI documentation generated successfully")
    } finally {
        await app.close()
    }
}

await generateSwagger()