import { PrismaClient } from "@repo/database"
import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PrismaPg } from "@prisma/adapter-pg"

@Injectable()
export class DatabaseService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(DatabaseService.name)

  constructor(configService: ConfigService) {
    const databaseUrl = configService.getOrThrow<string>("database.url")
    const adapter = new PrismaPg({
      connectionString: databaseUrl,
    })
    super({ adapter, log: ["query", "error", "warn", "info"] })
  }

  public async onModuleInit() {
    this.logger.log("Database connection established successfully.")
    await this.$connect()
  }

  async onModuleDestroy() {
    this.logger.log("Database connection closed successfully.")
    await this.$disconnect()
  }
}
