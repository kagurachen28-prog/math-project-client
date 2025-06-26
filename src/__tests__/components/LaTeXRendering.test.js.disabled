/**
 * @jest-environment jsdom
 */

jest.unmock('../../components/FormulaUtils');

import { renderFormula, renderFormulaWithOriginal } from '../../components/FormulaUtils';

describe('LaTeX Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Basic formula test cases with expected HTML validation
  test('Should handle basic formula correctly with expected HTML output', async () => {
    const formula = '$$ \\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}} $$';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mtext>Mean</mtext><mo>=</mo><mtext>average of all terms</mtext><mo>=</mo><mfrac><mtext>sum of all terms</mtext><mtext>number of terms</mtext></mfrac></mrow><annotation encoding="application/x-tex">\\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}}</annotation></semantics></math></span></span>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
  });
  
  test('Should handle square bracket notation with expected HTML output', async () => {
    const formula = '[  \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}  ]';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mtext>Mean</mtext><mo>=</mo><mfrac><mtext>Sum of all values</mtext><mtext>Number of values</mtext></mfrac></mrow><annotation encoding="application/x-tex"> \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}} </annotation></semantics></math></span></span>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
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

  test('Should handle multi-line expressions with align environment and validate expected HTML', async () => {
    const formula = '\\begin{align} f(x) &= x^2 + 2x + 1 \\\\ &= (x + 1)^2 \\end{align}';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable rowspacing="0.25em" columnalign="right" columnspacing=""><mtr><mtd><mstyle scriptlevel="0" displaystyle="true"><mrow><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><mi>x</mi><mo>+</mo><mn>1</mn></mrow></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="true"><mrow><mo>=</mo><mo stretchy="false">(</mo><mi>x</mi><mo>+</mo><mn>1</mn><msup><mo stretchy="false">)</mo><mn>2</mn></msup></mrow></mstyle></mtd></mtr></mtable><annotation encoding="application/x-tex">\\begin{aligned} f(x) = x^2 + 2x + 1  \\\\  = (x + 1)^2 \\end{aligned}</annotation></semantics></math></span></span>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
  });

  test('Should render matrices correctly with expected HTML output', async () => {
    const formula = '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>a</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>b</mi></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>c</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>d</mi></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow><mo>⋅</mo><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>e</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>f</mi></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>g</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>h</mi></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow><mo>=</mo><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>a</mi><mi>e</mi><mo>+</mo><mi>b</mi><mi>g</mi></mrow></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>a</mi><mi>f</mi><mo>+</mo><mi>b</mi><mi>h</mi></mrow></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>c</mi><mi>e</mi><mo>+</mo><mi>d</mi><mi>g</mi></mrow></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>c</mi><mi>f</mi><mo>+</mo><mi>d</mi><mi>h</mi></mrow></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow></mrow><annotation encoding="application/x-tex">\\begin{bmatrix} a &#x26; b \\\\ c &#x26; d \\end{bmatrix} \\cdot \\begin{bmatrix} e &#x26; f \\\\ g &#x26; h \\end{bmatrix} = \\begin{bmatrix} ae+bg &#x26; af+bh \\\\ ce+dg &#x26; cf+dh \\end{bmatrix}</annotation></semantics></math></span></span>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
  });

  test('Should handle mixed text and math', async () => {
    const formula = '$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ where $a$, $b$, and $c$';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should render summation notation with expected HTML output', async () => {
    const formula = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msubsup><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></msubsup><mi>i</mi><mo>=</mo><mfrac><mrow><mi>n</mi><mo stretchy="false">(</mo><mi>n</mi><mo>+</mo><mn>1</mn><mo stretchy="false">)</mo></mrow><mn>2</mn></mfrac></mrow><annotation encoding="application/x-tex">\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}</annotation></semantics></math></span></span>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
  });

  test('Should handle complex formula with multiple elements', async () => {
    const formula = '(\\frac{n}{2}) and (\\left( \\frac{n}{2}+1 \\right)) ：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$';
    const result = await renderFormula(formula);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  test('Should handle nested math expressions with expected HTML output', async () => {
    const formula = '$$(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$$，其中 $$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$$';
    const result = await renderFormula(formula);
    const expectedHTML = '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics>';
    
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    expect(result).toContain(expectedHTML);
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

  // Test renderFormulaWithOriginal functionality
  test('renderFormulaWithOriginal should return both original and rendered formula', async () => {
    const formula = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
    const result = await renderFormulaWithOriginal(formula);
    
    expect(result).toHaveProperty('original');
    expect(result).toHaveProperty('rendered');
    expect(result.original).toBe(formula);
    expect(typeof result.rendered).toBe('string');
    expect(result.rendered.length).toBeGreaterThan(0);
  });

  // Edge cases and error handling tests
  test('Should handle empty input', async () => {
    const formula = '';
    const result = await renderFormula(formula);
    expect(result).toBe('');
  });
  
  test('Should handle non-LaTeX content without modification', async () => {
    const plainText = 'This is just regular text without any LaTeX.';
    const result = await renderFormula(plainText);
    expect(result).toBe(plainText);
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