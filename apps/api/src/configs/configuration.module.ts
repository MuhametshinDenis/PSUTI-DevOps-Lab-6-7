import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import appConfig from "./app.config.js"
import authConfig from "./auth.config.js"
import corsConfig from "./cors.config.js"
import databaseConfig from "./database.config.js"

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [appConfig, authConfig, databaseConfig, corsConfig],
      isGlobal: true,
      envFilePath: ".env",
    }),
  ],
})
export class ConfigurationModule {}
