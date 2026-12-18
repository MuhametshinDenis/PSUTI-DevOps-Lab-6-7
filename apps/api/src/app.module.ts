import { Module } from "@nestjs/common"
import { APP_GUARD } from "@nestjs/core"
import { ClsPluginTransactional } from "@nestjs-cls/transactional"
import { TransactionalAdapterPrisma } from "@nestjs-cls/transactional-adapter-prisma"
import { ClsModule } from "nestjs-cls"
import { AuthGuard } from "./common/auth/auth.guard.js"
import { RolesGuard } from "./common/auth/roles.guard.js"
import { ConfigurationModule } from "./configs/configuration.module.js"
import { DatabaseModule } from "./infra/database/database/database.module.js"
import { DatabaseService } from "./infra/database/database/database.service.js"
import { InfraModule } from "./infra/database/infra.module.js"
import { AppointmentsModule } from "./modules/appointments/appointments.module.js"
import { AuthModule } from "./modules/auth/auth.module.js"
import { BarbersModule } from "./modules/barbers/barbers.module.js"
import { HealthModule } from "./modules/health/health.module.js"
import { ServicesModule } from "./modules/services/services.module.js"
import { UsersModule } from "./modules/users/users.module.js"

@Module({
  imports: [
    ConfigurationModule,
    InfraModule,
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
      },
      plugins: [
        new ClsPluginTransactional({
          imports: [DatabaseModule],
          adapter: new TransactionalAdapterPrisma({
            prismaInjectionToken: DatabaseService,
            sqlFlavor: "postgresql",
          }),
        }),
      ],
    }),
    UsersModule,
    AuthModule,
    ServicesModule,
    BarbersModule,
    AppointmentsModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
