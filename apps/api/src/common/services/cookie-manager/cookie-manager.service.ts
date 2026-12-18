import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import type { CookieOptions, Request, Response } from "express"
import { parseBoolean } from "../../utils/parse-boolean.js"
import { parseDuration } from "../../utils/parse-duration.js"
import { parseSameSite } from "../../utils/parse-same-site.js"

@Injectable()
export class CookieManagerService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Sets an HTTP cookie on the response.
   *
   * Uses the configured cookie name by default and applies
   * application-wide security options.
   *
   * @param response - Express response used to set the cookie.
   * @param name - Cookie name. Defaults to the configured session name.
   * @param value - Cookie value.
   * @param options - Additional cookie options that override the defaults.
   */
  public set({
    response,
    name = this.configService.getOrThrow<string>("session.name"),
    value,
    options,
  }: {
    response: Response
    name?: string
    value: string
    options?: CookieOptions
  }): void {
    const domain = this.configService.get<string>("cookie.domain")?.trim()

    response.cookie(name, value, {
      httpOnly: parseBoolean({
        value: this.configService.getOrThrow<string>("cookie.httpOnly"),
      }),
      secure: parseBoolean({
        value: this.configService.getOrThrow<string>("cookie.secure"),
      }),
      sameSite: parseSameSite({
        value: this.configService.getOrThrow<string>("cookie.sameSite"),
      }),
      maxAge: parseDuration({
        value: this.configService.getOrThrow<string>("cookie.maxAge"),
        unit: "ms",
      }),
      path: "/",
      ...(domain ? { domain } : {}),
      ...options,
    })
  }

  /**
   * Gets a cookie from the request.
   *
   * @param request - Express request containing the cookies.
   * @param name - Cookie name.
   * @returns The cookie value, or all cookies if no name is provided.
   */
  public get({
    request,
    name,
  }: {
    request: Request
    name: string
  }): string | undefined

  public get({
    request,
    name,
  }: {
    request: Request
    name?: undefined
  }): Record<string, string>

  public get({
    request,
    name,
  }: {
    request: Request
    name?: string
  }): string | Record<string, string> | undefined {
    if (name) {
      return request.cookies[name]
    }

    return request.cookies
  }

  /**
   * Gets the current session ID from the request cookies.
   *
   * @param request - Express request containing the session cookie.
   * @returns The session ID, or `undefined` if no session exists.
   */
  public getSession(request: Request): string | undefined {
    return this.get({
      request,
      name: this.configService.getOrThrow<string>("session.name"),
    })
  }

  public clear({
    response,
    name = this.configService.getOrThrow<string>("session.name"),
  }: {
    response: Response
    name?: string
  }): void {
    const domain = this.configService.get<string>("cookie.domain")?.trim()

    response.clearCookie(name, {
      path: "/",
      httpOnly: parseBoolean({
        value: this.configService.getOrThrow<string>("cookie.httpOnly"),
      }),
      secure: parseBoolean({
        value: this.configService.getOrThrow<string>("cookie.secure"),
      }),
      sameSite: parseSameSite({
        value: this.configService.getOrThrow<string>("cookie.sameSite"),
      }),
      ...(domain ? { domain } : {}),
    })
  }
}
