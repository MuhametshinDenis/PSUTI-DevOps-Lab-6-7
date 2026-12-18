import { Module } from "@nestjs/common"
import { ServicesModule } from "../services/services.module.js"
import { UsersModule } from "../users/users.module.js"
import { BarbersController } from "./barbers.controller.js"
import { BarbersService } from "./barbers.service.js"
import { BarbersRepository } from "./repositories/barbers.repository.js"

@Module({
  imports: [UsersModule, ServicesModule],
  controllers: [BarbersController],
  providers: [BarbersService, BarbersRepository],
  exports: [BarbersService, BarbersRepository],
})
export class BarbersModule {}
