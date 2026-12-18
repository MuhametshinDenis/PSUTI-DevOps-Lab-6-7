import { Module } from "@nestjs/common"
import { BarbersModule } from "../barbers/barbers.module.js"
import { ServicesModule } from "../services/services.module.js"
import { AppointmentsController } from "./appointments.controller.js"
import { AppointmentsService } from "./appointments.service.js"
import { AppointmentsRepository } from "./repositories/appointments.repository.js"

@Module({
  imports: [BarbersModule, ServicesModule],
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AppointmentsRepository],
})
export class AppointmentsModule {}
