/**
 * Test utilities for LaTeX and formula rendering
 */

import { render, waitFor } from '@testing-library/react';
import { renderFormula, renderFormulaWithOriginal } from '../components/FormulaUtils';

// Mock KaTeX rendering results
export const mockKatexRender = (input) => {
  const mathClass = input.includes('\\frac') ? 'katex-display' : 'katex';
  return `<span class="${mathClass}">${input}</span>`;
};

// Common test formulas
export const testFormulas = {
  simple: {
    quadratic: 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}',
    pythagorean: 'a^2 + b^2 = c^2',
    euler: 'e^{i\\pi} + 1 = 0'
  },
  inline: {
    basic: 'The formula $E = mc^2$ is famous',
    multiple: 'For $a > 0$ and $b > 0$, we have $\\sqrt{ab} \\leq \\frac{a+b}{2}$',
    mixed: 'Given $f(x) = x^2$, then $f\'(x) = 2x$'
  },
  display: {
    basic: '$$\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$',
    matrix: '$$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$$',
    aligned: '$$\\begin{align} x &= 1 \\\\ y &= 2 \\end{align}$$'
  },
  complex: {
    mixed: 'Consider $f(x)$:\n$$f(x) = \\begin{cases} x^2 & \\text{if } x \\geq 0 \\\\ -x^2 & \\text{if } x < 0 \\end{cases}$$\nThis is a piecewise function.',
    nested: '$$\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}$$'
  },
  problematic: {
    specialChars: 'The set $\\{x \\in \\mathbb{R} : |x| < 1\\}$',
    escapedDollar: 'Price is \\$50 and formula is $x + y = z$',
    unclosed: 'This has an unclosed $x + y = ',
    empty: 'Empty math: $$$$'
  }
};

// Test utilities for formula rendering
export const testFormulaRendering = async (formula, expectedPatterns = []) => {
  const result = await renderFormula(formula);
  
  // Basic checks
  expect(result).toBeTruthy();
  expect(result).toContain('katex');
  
  // Check for expected patterns
  expectedPatterns.forEach(pattern => {
    expect(result).toMatch(pattern);
  });
  
  return result;
};

// Test batch formula rendering
export const testBatchFormulaRendering = async (formulas) => {
  const results = await Promise.all(
    formulas.map(formula => renderFormula(formula))
  );
  
  results.forEach((result, index) => {
    expect(result).toBeTruthy();
    expect(result).toContain('katex');
  });
  
  return results;
};

// Create a test component with formula
export const FormulaTestComponent = ({ formula, showOriginal = false }) => {
  const [rendered, setRendered] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  
  React.useEffect(() => {
    const renderContent = async () => {
      try {
        setLoading(true);
        const result = showOriginal 
          ? await renderFormulaWithOriginal(formula)
          : await renderFormula(formula);
        setRendered(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    renderContent();
  }, [formula, showOriginal]);
  
  if (loading) return <div data-testid="loading">Loading...</div>;
  if (error) return <div data-testid="error">{error}</div>;
  
  return (
    <div 
      data-testid="formula-content"
      dangerouslySetInnerHTML={{ __html: rendered }}
    />
  );
};

// Test formula component rendering
export const renderFormulaComponent = async (formula, options = {}) => {
  const utils = render(
    <FormulaTestComponent formula={formula} {...options} />
  );
  
  // Wait for loading to complete
  await waitFor(() => {
    expect(utils.queryByTestId('loading')).not.toBeInTheDocument();
  });
  
  return utils;
};

// Assertion helpers
export const expectFormulaToRender = async (formula) => {
  const { getByTestId } = await renderFormulaComponent(formula);
  const content = getByTestId('formula-content');
  
  expect(content).toBeInTheDocument();
  expect(content.innerHTML).toContain('katex');
  
  return content;
};

export const expectFormulaToContain = async (formula, expectedContent) => {
  const content = await expectFormulaToRender(formula);
  
  if (Array.isArray(expectedContent)) {
    expectedContent.forEach(expected => {
      expect(content.innerHTML).toContain(expected);
    });
  } else {
    expect(content.innerHTML).toContain(expectedContent);
  }
  
  return content;
};

export const expectFormulaToFail = async (formula, expectedError) => {
  const { getByTestId } = await renderFormulaComponent(formula);
  
  const error = getByTestId('error');
  expect(error).toBeInTheDocument();
  
  if (expectedError) {
    expect(error.textContent).toContain(expectedError);
  }
  
  return error;
};

// Mock formula processing pipeline
export const createMockFormulaProcessor = () => {
  const processor = {
    process: jest.fn(async (input) => {
      // Simple mock processing
      let output = input;
      
      // Replace inline math
      output = output.replace(/\$([^$]+)\$/g, '<span class="math math-inline">$1</span>');
      
      // Replace display math
      output = output.replace(/\$\$([^$]+)\$\$/g, '<div class="math math-display">$1</div>');
      
      return {
        value: output,
        toString: () => output
      };
    })
  };
  
  return processor;
};

// Performance testing utilities
export const measureFormulaRenderTime = async (formula) => {
  const start = performance.now();
  await renderFormula(formula);
  const end = performance.now();
  
  return end - start;
};

export const benchmarkFormulas = async (formulas, iterations = 10) => {
  const results = {};
  
  for (const [name, formula] of Object.entries(formulas)) {
    const times = [];
    
    for (let i = 0; i < iterations; i++) {
      const time = await measureFormulaRenderTime(formula);
      times.push(time);
    }
    
    results[name] = {
      average: times.reduce((a, b) => a + b, 0) / times.length,
      min: Math.min(...times),
      max: Math.max(...times),
      times
    };
  }
  
  return results;
};

// Snapshot testing utilities
export const createFormulaSnapshot = async (formula) => {
  const rendered = await renderFormula(formula);
  
  // Normalize for consistent snapshots
  const normalized = rendered
    .replace(/katex-[a-f0-9]{6}/g, 'katex-HASH') // Normalize generated IDs
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
  
  return normalized;
};

// Debug utilities
export const debugFormula = async (formula) => {
  console.log('Input formula:', formula);
  
  try {
    const result = await renderFormula(formula);
    console.log('Rendered output:', result);
    
    // Extract math elements
    const mathElements = result.match(/<[^>]*class="[^"]*math[^"]*"[^>]*>.*?<\/[^>]+>/g) || [];
    console.log('Math elements found:', mathElements.length);
    mathElements.forEach((el, i) => console.log(`  ${i + 1}:`, el));
    
    return result;
  } catch (error) {
    console.error('Rendering error:', error);
    throw error;
  }
};

export default {
  mockKatexRender,
  testFormulas,
  testFormulaRendering,
  testBatchFormulaRendering,
  FormulaTestComponent,
  renderFormulaComponent,
  expectFormulaToRender,
  expectFormulaToContain,
  expectFormulaToFail,
  createMockFormulaProcessor,
  measureFormulaRenderTime,
  benchmarkFormulas,
  createFormulaSnapshot,
  debugFormula
};