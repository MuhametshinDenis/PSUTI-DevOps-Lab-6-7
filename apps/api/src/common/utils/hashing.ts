import argon2 from "argon2"

/**
 * Хэширует пароль через Argon2.
 *
 * @param data - Параметры хэширования.
 * @param data.plainText - Пароль в открытом виде.
 * @returns Argon2-хэш пароля.
 *
 * @example
 * const passwordHash = await hash({ plainText: 'secret' });
 * // '$argon2id$v=19$m=...'
 */
export async function hash(data: { plainText: string }) {
  return await argon2.hash(data.plainText)
}

/**
 * Проверяет пароль против Argon2-хэша.
 *
 * @param data - Параметры проверки.
 * @param data.hash - Сохранённый Argon2-хэш.
 * @param data.plainText - Пароль в открытом виде.
 * @returns `true`, если пароль совпадает с хэшем.
 *
 * @example
 * const isValid = await verify({
 *   hash: storedHash,
 *   plainText: 'secret',
 * });
 * // true
 */
export async function verify(data: { hash: string; plainText: string }) {
  return await argon2.verify(data.hash, data.plainText)
}
