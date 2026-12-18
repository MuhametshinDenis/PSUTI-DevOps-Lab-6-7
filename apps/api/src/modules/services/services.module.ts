import { Module } from "@nestjs/common"
import { ServicesRepository } from "./repositories/services.repository.js"
import { ServicesController } from "./services.controller.js"
import { ServicesService } from "./services.service.js"

@Module({
  controllers: [ServicesController],
  providers: [ServicesService, ServicesRepository],
  exports: [ServicesService, ServicesRepository],
})
export class ServicesModule {}
