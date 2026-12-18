import { registerAs } from "@nestjs/config"

const WEEK_IN_SECONDS = 60 * 60 * 24 * 7

export default registerAs("auth", () => ({
  tokenSecret: process.env.AUTH_TOKEN_SECRET,
  tokenTtlSeconds: Number(
    process.env.AUTH_TOKEN_TTL_SECONDS || WEEK_IN_SECONDS
  ),
}))
