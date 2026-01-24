// Test setup file for Jest
import '@jest/globals';

declare global {
  namespace jest {
    interface Matchers<R> {
      toBe(expected: any): R;
      toEqual(expected: any): R;
      toHaveProperty(propertyName: string, value?: any): R;
      toContain(expected: any): R;
      toMatch(pattern: RegExp | string): R;
      toBeGreaterThan(expected: number): R;
      toBeLessThanOrEqual(expected: number): R;
      not: Matchers<R>;
    }
  }
}

export {};
