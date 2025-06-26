/**
 * Example test file to verify Jest setup is working
 */

describe('Basic Jest Setup', () => {
  test('should perform basic arithmetic', () => {
    expect(1 + 1).toBe(2);
  });

  test('should handle objects', () => {
    const data = { name: 'test', value: 42 };
    expect(data).toEqual({ name: 'test', value: 42 });
  });

  test('should handle arrays', () => {
    const numbers = [1, 2, 3, 4, 5];
    expect(numbers).toHaveLength(5);
    expect(numbers).toContain(3);
  });

  test('should handle strings', () => {
    const text = 'Hello, World!';
    expect(text).toMatch(/World/);
    expect(text).toHaveLength(13);
  });

  test('should handle boolean values', () => {
    expect(true).toBeTruthy();
    expect(false).toBeFalsy();
    expect(null).toBeNull();
    expect(undefined).toBeUndefined();
  });
});

describe('Async Operations', () => {
  test('should handle promises', async () => {
    const promise = Promise.resolve('success');
    await expect(promise).resolves.toBe('success');
  });

  test('should handle rejected promises', async () => {
    const promise = Promise.reject(new Error('failure'));
    await expect(promise).rejects.toThrow('failure');
  });
});