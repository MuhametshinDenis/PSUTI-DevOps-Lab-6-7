import { Module } from "@nestjs/common"
import { CookieManagerService } from "./cookie-manager.service.js"

@Module({
  providers: [CookieManagerService],
  exports: [CookieManagerService],
})
export class CookieManagerModule {}
