import { describe, it, expect } from 'vitest'
import {
  generateCode,
  formatCode,
  parseCode,
  isValidCode,
} from './code-generator'

describe('code-generator', () => {
  describe('generateCode', () => {
    it('기본 길이 8자리 코드를 생성해야 함', () => {
      const code = generateCode()
      expect(code).toHaveLength(8)
    })

    it('지정된 길이의 코드를 생성해야 함', () => {
      const code = generateCode(12)
      expect(code).toHaveLength(12)
    })

    it('Base32 문자만 포함해야 함', () => {
      const code = generateCode()
      // 혼동되는 문자가 없어야 함: 0, o, 1, l, i
      expect(code).not.toMatch(/[01oli]/i)
    })

    it('소문자만 포함해야 함', () => {
      const code = generateCode()
      expect(code).toBe(code.toLowerCase())
    })

    it('매번 다른 코드를 생성해야 함', () => {
      const codes = new Set<string>()
      for (let i = 0; i < 100; i++) {
        codes.add(generateCode())
      }
      // 100개 중 거의 모두 다른 값이어야 함
      expect(codes.size).toBeGreaterThan(95)
    })
  })

  describe('formatCode', () => {
    it('8자리 코드를 하이픈으로 포맷팅해야 함', () => {
      expect(formatCode('ab3d5x9k')).toBe('ab3d-5x9k')
    })

    it('8자리가 아닌 코드는 그대로 반환해야 함', () => {
      expect(formatCode('abc')).toBe('abc')
      expect(formatCode('abcdefghij')).toBe('abcdefghij')
    })
  })

  describe('parseCode', () => {
    it('하이픈을 제거해야 함', () => {
      expect(parseCode('ab3d-5x9k')).toBe('ab3d5x9k')
    })

    it('소문자로 변환해야 함', () => {
      expect(parseCode('AB3D-5X9K')).toBe('ab3d5x9k')
    })

    it('여러 하이픈을 제거해야 함', () => {
      expect(parseCode('ab-3d-5x-9k')).toBe('ab3d5x9k')
    })
  })

  describe('isValidCode', () => {
    it('유효한 8자리 Base32 코드를 통과시켜야 함', () => {
      expect(isValidCode('ab3d5x9k')).toBe(true)
    })

    it('포맷팅된 코드도 유효해야 함', () => {
      expect(isValidCode('ab3d-5x9k')).toBe(true)
    })

    it('대문자 코드도 유효해야 함', () => {
      expect(isValidCode('AB3D5X9K')).toBe(true)
    })

    it('8자리가 아닌 코드는 무효해야 함', () => {
      expect(isValidCode('abc')).toBe(false)
      expect(isValidCode('abcdefghij')).toBe(false)
    })

    it('혼동 문자가 포함된 코드는 무효해야 함', () => {
      expect(isValidCode('0b3d5x9k')).toBe(false) // 0 포함
      expect(isValidCode('1b3d5x9k')).toBe(false) // 1 포함
      expect(isValidCode('ob3d5x9k')).toBe(false) // o 포함
      expect(isValidCode('lb3d5x9k')).toBe(false) // l 포함
      expect(isValidCode('ib3d5x9k')).toBe(false) // i 포함
    })
  })
})
