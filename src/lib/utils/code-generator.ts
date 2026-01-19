/**
 * Base32 코드 생성기
 * 혼동되기 쉬운 문자 제외 (0, o, 1, l, i)
 * Crockford's Base32 변형 사용
 */

const BASE32_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz'

/**
 * 지정된 길이의 Base32 코드 생성
 * @param length 코드 길이 (기본값: 8)
 * @returns 생성된 코드
 */
export function generateCode(length: number = 8): string {
  let result = ''

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * BASE32_ALPHABET.length)
    result += BASE32_ALPHABET[randomIndex]
  }

  return result
}

/**
 * 코드를 읽기 쉬운 형식으로 포맷팅 (예: ab3d-5x9k)
 * @param code 원본 코드
 * @returns 포맷팅된 코드
 */
export function formatCode(code: string): string {
  if (code.length !== 8) return code
  return `${code.slice(0, 4)}-${code.slice(4)}`
}

/**
 * 포맷팅된 코드를 원본으로 파싱
 * @param formattedCode 포맷팅된 코드
 * @returns 원본 코드
 */
export function parseCode(formattedCode: string): string {
  return formattedCode.replace(/-/g, '').toLowerCase()
}

/**
 * 코드 유효성 검사
 * @param code 검사할 코드
 * @returns 유효 여부
 */
export function isValidCode(code: string): boolean {
  const parsed = parseCode(code)
  if (parsed.length !== 8) return false

  return parsed.split('').every((char) => BASE32_ALPHABET.includes(char))
}
