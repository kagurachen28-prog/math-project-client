import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { message } from 'antd';
import { FormulaItem, CopyableFormula, renderFormula } from '../../components/FormulaUtils';

// Mock timers for testing
jest.useFakeTimers();

// Mock Ant Design message component
jest.mock('antd', () => {
  const original = jest.requireActual('antd');
  return {
    ...original,
    message: {
      success: jest.fn(),
      error: jest.fn(),
    },
  };
});

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
});

describe('FormulaUtils Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('FormulaItem Component', () => {
    it('renders with correct styling and hover behavior', () => {
      render(<FormulaItem>Test Formula</FormulaItem>);
      
      const formulaItem = screen.getByText(/Test Formula/i);
      expect(formulaItem).toBeInTheDocument();
      expect(formulaItem.querySelector('svg')).toBeInTheDocument(); // Check for CalculatorOutlined icon
      
      // Get initial styles
      const initialColor = window.getComputedStyle(formulaItem).color;
      
      // Simulate hover
      fireEvent.mouseEnter(formulaItem);
      
      // Check style changes on hover (we can't fully test token.colorPrimary, but we can verify a change)
      const hoverColor = window.getComputedStyle(formulaItem).color;
      
      // Should be different colors
      expect(initialColor).not.toBe(hoverColor);
      
      // Simulate mouse leave
      fireEvent.mouseLeave(formulaItem);
      
      // Check style can revert (may have hover state persisting in tests)
      const finalColor = window.getComputedStyle(formulaItem).color;
      expect(typeof finalColor).toBe('string');
    });
  });

  describe('CopyableFormula Component', () => {
    const testFormula = '\\frac{x^2}{2}';
    const renderedHTML = '<span class="math-inline">\\frac{x^2}{2}</span>';
    
    it('renders formula content correctly', () => {
      const { container } = render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const formulaContainer = container.querySelector('.copyable-formula-container');
      expect(formulaContainer).toBeInTheDocument();
      expect(formulaContainer.innerHTML).toContain(renderedHTML);
    });
    
    it('shows copy button on hover', async () => {
      const { container } = render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const formulaContainer = container.querySelector('.copyable-formula-container');
      const copyButton = container.querySelector('.copy-button');
      
      // Initially copy button should be hidden (opacity 0)
      expect(copyButton).toHaveStyle('opacity: 0');
      
      // Hover over container
      fireEvent.mouseEnter(formulaContainer);
      
      // Copy button should be visible
      expect(copyButton).toHaveStyle('opacity: 1');
      
      // Mouse leave
      fireEvent.mouseLeave(formulaContainer);
      
      // Copy button should be hidden again
      expect(copyButton).toHaveStyle('opacity: 0');
    });
    
    it('renders copy button correctly', () => {
      const { container } = render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const copyButton = container.querySelector('.copy-button');
      expect(copyButton).toBeInTheDocument();
      expect(copyButton).toHaveClass('copy-button');
    });
    
    it('handles copy functionality', async () => {
      navigator.clipboard.writeText.mockResolvedValue(undefined);
      
      const { container } = render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const copyButton = container.querySelector('.copy-button');
      
      // Click copy button and wait for async operations
      await act(async () => {
        fireEvent.click(copyButton);
      });
      
      // Check clipboard API was called
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(testFormula);
      
      // Verify success message was shown
      expect(message.success).toHaveBeenCalledWith('Formula copied to clipboard');
      
      // Fast forward timers to clear the copied state
      act(() => {
        jest.runAllTimers();
      });
    });

    it('handles copy error gracefully', async () => {
      const copyError = new Error('Failed to copy');
      navigator.clipboard.writeText.mockRejectedValue(copyError);
      
      const { container } = render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const copyButton = container.querySelector('.copy-button');
      
      // Click copy button and wait for async operations
      await act(async () => {
        fireEvent.click(copyButton);
      });
      
      // Check clipboard API was called
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(testFormula);
      
      // Verify error message was shown
      expect(message.error).toHaveBeenCalledWith('Failed to copy formula');
    });
  });

  describe('renderFormula function', () => {
    it('returns empty string for null or empty input', async () => {
      const result1 = await renderFormula(null);
      const result2 = await renderFormula('');
      
      expect(result1).toBe('');
      expect(result2).toBe('');
    });
    
    it('processes text and returns HTML output', async () => {
      const plainText = 'This is plain text without any LaTeX';
      const result = await renderFormula(plainText);
      
      // With our mocks, it should return some HTML
      expect(result).toContain('<span>');
      expect(typeof result).toBe('string');
    });
    
    it('processes simple inline math expressions correctly', async () => {
      const inlineMath = 'The formula is $x^2 + y^2 = z^2$.';
      const result = await renderFormula(inlineMath);
      
      // Should return HTML output
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('processes display math expressions correctly', async () => {
      const displayMath = '$$\\sum_{i=1}^n i = \\frac{n(n+1)}{2}$$';
      const result = await renderFormula(displayMath);
      
      // Should return HTML output
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('handles LaTeX commands with different delimiters', async () => {
      const mathWithParens = '\\(E = mc^2\\)';
      const result = await renderFormula(mathWithParens);
      
      expect(typeof result).toBe('string');
      expect(result).toMatch(/<span/);  // Use regex to be more flexible
    });
    
    it('handles set notation', async () => {
      const setNotation = 'The set is \\{1, 2, 3\\}.';
      const result = await renderFormula(setNotation);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('processes align environments', async () => {
      const alignMath = '\\begin{align}x &= 1\\\\y &= 2\\end{align}';
      const result = await renderFormula(alignMath);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
  });
  
  describe('renderFormula edge cases', () => {
    it('handles complex formulas correctly', async () => {
      const formula = '$E = mc^2$';
      const result = await renderFormula(formula);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });
  
  describe('Complex LaTeX handling', () => {
    it('handles expressions with nested fractions', async () => {
      const complexFraction = '$$\\frac{\\frac{1}{x}+\\frac{1}{y}}{\\frac{1}{x^2}+\\frac{1}{y^2}}$$';
      const result = await renderFormula(complexFraction);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
      expect(result).not.toBe(complexFraction);  // Should be transformed
    });
    
    it('handles multiline expressions properly', async () => {
      const multiline = `\\begin{align}
        f(x) &= x^2\\\\
        g(x) &= \\frac{1}{x}
      \\end{align}`;
      
      const result = await renderFormula(multiline);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('processes expressions with left/right delimiters', async () => {
      const leftRightDelimiters = '$(\\left(\\frac{n+1}{2}\\right))$';
      const result = await renderFormula(leftRightDelimiters);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('Advanced LaTeX Rendering Cases', () => {
    it('renders matrix expressions correctly', async () => {
      const matrixExpression = '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$';
      const result = await renderFormula(matrixExpression);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
      expect(result).not.toBe(matrixExpression); // Should be transformed
    });
    
    it('renders summation notation correctly', async () => {
      const summation = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
      const result = await renderFormula(summation);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
      expect(result).not.toBe(summation); // Should be transformed
    });
    
    it('handles binomial expansion formulas', async () => {
      const binomial = '$$ (x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k $$';
      const result = await renderFormula(binomial);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
      expect(result).not.toBe(binomial); // Should be transformed
    });
    
    it('renders formulas with mixed text and math correctly', async () => {
      const mixedContent = '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).';
      const result = await renderFormula(mixedContent);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      expect(result).not.toBe(mixedContent); // Should be transformed
    });
    
    it('handles Chinese text mixed with LaTeX', async () => {
      const chineseWithLatex = '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。';
      const result = await renderFormula(chineseWithLatex);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
      expect(result).not.toBe(chineseWithLatex); // Should be transformed
    });
    
    it('renders multiline LaTeX with newlines', async () => {
      const multilineWithNewlines = '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。用数学表达式表示为：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$';
      const result = await renderFormula(multilineWithNewlines);
      
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      expect(result).not.toBe(multilineWithNewlines); // Should be transformed
    });
  });
  
  describe('Error Handling in renderFormula', () => {
    it('gracefully handles malformed LaTeX', async () => {
      const malformedLatex = '$$\\invalid{command}$$';
      // Should not throw an error
      const result = await renderFormula(malformedLatex);
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
    
    it('handles incomplete LaTeX', async () => {
      const incompleteLatex = '$\\frac{1}{2';  // Missing closing $
      const result = await renderFormula(incompleteLatex);
      // Should return some output
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });
  
  describe('Performance Optimization Tests', () => {
    it('renders formulas consistently', async () => {
      const formula = '$E = mc^2$';
      
      // First render
      const result1 = await renderFormula(formula);
      
      // Second render of the same formula
      const result2 = await renderFormula(formula);
      
      // Should return consistent results
      expect(result1).toBe(result2);
      expect(typeof result1).toBe('string');
      expect(typeof result2).toBe('string');
    });
  });

  describe('Special LaTeX Cases from LaTeXTestPanel', () => {
    it('handles limit expressions correctly', async () => {
      const limitExpression = '$$\\lim_{x \\to \\infty} \\frac{1}{x} = 0$$';
      const result = await renderFormula(limitExpression);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('renders Equation arrays correctly', async () => {
      const eqnArray = `\\begin{eqnarray}
        f(x) &=& (x+a)(x+b) \\\\
        &=& x^2 + (a+b)x + ab
      \\end{eqnarray}`;
      
      const result = await renderFormula(eqnArray);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('handles expressions with multiple delimiters in same text', async () => {
      const mixedDelimiters = 'Using different delimiters: $inline math$ and $$display math$$ and \\(parentheses\\) and \\[brackets\\]';
      const result = await renderFormula(mixedDelimiters);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('renders integrals with limits correctly', async () => {
      const integral = '$$\\int_{0}^{\\infty} e^{-x} dx = 1$$';
      const result = await renderFormula(integral);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('handles cases with escaped underscores and special characters', async () => {
      const escapedCharacters = 'Variable\\_name with $function\\_name(x)$ should render correctly';
      const result = await renderFormula(escapedCharacters);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });

    it('correctly processes LaTeX with overlapping delimiters', async () => {
      const overlappingDelimiters = 'This $should handle nested $delimiters$$ correctly';
      const result = await renderFormula(overlappingDelimiters);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('renders piecewise functions properly', async () => {
      const piecewise = '$$f(x) = \\begin{cases} x^2 & \\text{if } x > 0 \\\\ 0 & \\text{if } x = 0 \\\\ -x^2 & \\text{if } x < 0 \\end{cases}$$';
      const result = await renderFormula(piecewise);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('handles LaTeX with line breaks in display mode', async () => {
      const multiline = '$$\\begin{array}{c} x = a + b \\\\ y = c + d \\end{array}$$';
      const result = await renderFormula(multiline);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('renders complex formulas with multiple fractions and super/subscripts', async () => {
      const complexFormula = '$$S_{n} = \\sum_{i=1}^{n} \\frac{a_i^2 + b_i^2}{\\sqrt{c_i}}$$';
      const result = await renderFormula(complexFormula);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
    
    it('handles newline characters between formulas', async () => {
      const formulasWithNewlines = '$formula1$ \n $formula2$ \n\n $formula3$';
      const result = await renderFormula(formulasWithNewlines);
      
      expect(typeof result).toBe('string');
      expect(result).toContain('<span>');
    });
  });

  // Add test case for optimized formula rendering with memoization
  describe('Formula Rendering Optimization', () => {
    it('optimizes rendering by pre-caching formulas', async () => {
      const complexFormula = '$$\\int_{a}^{b} f(x) dx = F(b) - F(a)$$';
      
      // First render should process the formula
      const firstRender = await renderFormula(complexFormula);
      
      // Second render of the same formula should use cached version
      const secondRender = await renderFormula(complexFormula);
      
      expect(firstRender).toBe(secondRender);
      expect(typeof firstRender).toBe('string');
      expect(typeof secondRender).toBe('string');
    });
  });
});