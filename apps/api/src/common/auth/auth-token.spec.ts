import { signAccessToken, verifyAccessToken } from "./auth-token.js"

const secret = "test-secret"

describe("токен доступа", () => {
  it("подписывает и читает идентификатор пользователя", () => {
    const token = signAccessToken({
      userId: 7,
      secret,
      ttlSeconds: 60,
      now: 1_000_000,
    })

    expect(verifyAccessToken({ token, secret, now: 1_000_000 })).toEqual({
      sub: 7,
    })
  })

  it("отклоняет просроченный токен", () => {
    const token = signAccessToken({
      userId: 7,
      secret,
      ttlSeconds: 10,
      now: 0,
    })

    expect(() => verifyAccessToken({ token, secret, now: 11_000 })).toThrow(
      "Срок действия токена истёк"
    )
  })

  it("отклоняет подменённую подпись", () => {
    const token = signAccessToken({
      userId: 7,
      secret,
      ttlSeconds: 60,
      now: 0,
    })

    expect(() =>
      verifyAccessToken({
        token: `${token}x`,
        secret,
        now: 0,
      })
    ).toThrow("Некорректный токен")
  })
})
