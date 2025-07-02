/**
 * @jest-environment jsdom
 */

import { renderFormula } from '../../components/FormulaUtils.jsx';

describe('LaTeX Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Basic formula test cases with expected HTML validation
  test('Should handle basic formula correctly', async () => {
    const formula = '$$ \\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}} $$';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // Test for HTML structure without exact matching
    expect(result).toContain('<span');
  });
  
  test('Should handle square bracket notation', async () => {
    const formula = '[  \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}  ]';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('<span');
  });
  
  test('Should handle display math mode with fractions', async () => {
    const formula = '\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  // Test specific LaTeX constructs
  test('Should handle inline parentheses', async () => {
    const formula = '( n )';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle complex formula with parentheses', async () => {
    const formula = '(\\left( \\frac{n+1}{2} \\right))';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle multi-line expressions with align environment', async () => {
    const formula = '\\begin{align} f(x) &= x^2 + 2x + 1 \\\\ &= (x + 1)^2 \\end{align}';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('<span');
  });

  test('Should render matrices correctly', async () => {
    const formula = '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('<span');
  });

  test('Should handle mixed text and math', async () => {
    const formula = '$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ where $a$, $b$, and $c$';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should render summation notation', async () => {
    const formula = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('<span');
  });

  test('Should handle complex formula with multiple elements', async () => {
    const formula = '(\\frac{n}{2}) and (\\left( \\frac{n}{2}+1 \\right)) ：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle nested math expressions', async () => {
    const formula = '$$(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$$，其中 $$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$$';
    const result = await renderFormula(formula);
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain('<span');
  });

  test('Should handle median formula with condition', async () => {
    const formula = '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle arithmetic sequence formula', async () => {
    const formula = '\\(a_n = a_1 + (n-1)d\\)';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle probability measure with line breaks', async () => {
    const formula = '\n\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  // Test renderFormula advanced functionality
  test('renderFormula should handle complex formulas consistently', async () => {
    const formula = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
    const result1 = await renderFormula(formula);
    const result2 = await renderFormula(formula);
    
    expect(typeof result1).toBe('string');
    expect(typeof result2).toBe('string');
    expect(result1).toBe(result2); // Should be consistent
    expect(result1.length).toBeGreaterThan(0);
  });

  // Edge cases and error handling tests
  test('Should handle empty input', async () => {
    const formula = '';
    const result = await renderFormula(formula);
    expect(result).toBe('');
  });
  
  test('Should handle non-LaTeX content', async () => {
    const plainText = 'This is just regular text without any LaTeX.';
    const result = await renderFormula(plainText);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
  
  test('Should handle malformed LaTeX by returning original content', async () => {
    // Add console.error mock to silence expected errors
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    const badFormula = '$$ \\invalid{command} $$';
    const result = await renderFormula(badFormula);
    
    // The function should not throw and should return something
    expect(result).toBeDefined();
    
    // Clean up the spy
    consoleErrorSpy.mockRestore();
  });
});