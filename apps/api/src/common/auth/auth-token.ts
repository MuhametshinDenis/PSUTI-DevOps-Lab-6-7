import { createHmac, timingSafeEqual } from "node:crypto"

type TokenPayload = {
  sub: number
  exp: number
}

export function signAccessToken(data: {
  userId: number
  secret: string
  ttlSeconds: number
  now: number
}): string {
  const payload: TokenPayload = {
    sub: data.userId,
    exp: Math.floor(data.now / 1000) + data.ttlSeconds,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const signature = createHmac("sha256", data.secret)
    .update(body)
    .digest("base64url")

  return `${body}.${signature}`
}

export function verifyAccessToken(data: {
  token: string
  secret: string
  now: number
}): { sub: number } {
  const parts = data.token.split(".")

  if (parts.length !== 2) {
    throw new Error("Некорректный токен")
  }

  const [body, signature] = parts
  const expected = createHmac("sha256", data.secret)
    .update(body)
    .digest("base64url")
  const actualBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)

  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    throw new Error("Некорректный токен")
  }

  const payload = JSON.parse(
    Buffer.from(body, "base64url").toString("utf8")
  ) as Partial<TokenPayload>

  if (typeof payload.sub !== "number" || typeof payload.exp !== "number") {
    throw new Error("Некорректный токен")
  }

  if (payload.exp <= Math.floor(data.now / 1000)) {
    throw new Error("Срок действия токена истёк")
  }

  return { sub: payload.sub }
}
