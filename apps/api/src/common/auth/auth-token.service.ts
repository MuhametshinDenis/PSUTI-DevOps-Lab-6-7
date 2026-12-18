import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { signAccessToken, verifyAccessToken } from "./auth-token.js"

@Injectable()
export class AuthTokenService {
  private readonly secret: string
  private readonly ttlSeconds: number

  constructor(configService: ConfigService) {
    this.secret = configService.getOrThrow<string>("auth.tokenSecret")
    this.ttlSeconds = configService.getOrThrow<number>("auth.tokenTtlSeconds")
  }

  public sign(userId: number): string {
    return signAccessToken({
      userId,
      secret: this.secret,
      ttlSeconds: this.ttlSeconds,
      now: Date.now(),
    })
  }

  public verify(token: string): { sub: number } {
    return verifyAccessToken({
      token,
      secret: this.secret,
      now: Date.now(),
    })
  }
}
