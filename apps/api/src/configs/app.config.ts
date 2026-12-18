import { registerAs } from "@nestjs/config"

export default registerAs("app", () => ({
  port: Number(process.env.APPLICATION_API_PORT || 8080),
}))
