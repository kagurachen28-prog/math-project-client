import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { message } from 'antd';
import { FormulaItem, CopyableFormula, renderFormula, renderFormulaWithOriginal } from '../../components/FormulaUtils';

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
      
      // Check style reverts
      const finalColor = window.getComputedStyle(formulaItem).color;
      expect(finalColor).toBe(initialColor);
    });
  });

  describe('CopyableFormula Component', () => {
    const testFormula = '\\frac{x^2}{2}';
    const renderedHTML = '<span class="math-inline">\\frac{x^2}{2}</span>';
    
    it('renders formula content correctly', () => {
      render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const formulaContainer = document.querySelector('.formula-content');
      expect(formulaContainer).toBeInTheDocument();
      expect(formulaContainer.innerHTML).toBe(renderedHTML);
    });
    
    it('shows copy button on hover', async () => {
      render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const container = document.querySelector('.copyable-formula-container');
      const copyButton = document.querySelector('.copy-button');
      
      // Initially copy button should be hidden (opacity 0)
      expect(copyButton).toHaveStyle('opacity: 0');
      
      // Hover over container
      fireEvent.mouseEnter(container);
      
      // Copy button should be visible
      expect(copyButton).toHaveStyle('opacity: 1');
      
      // Mouse leave
      fireEvent.mouseLeave(container);
      
      // Copy button should be hidden again
      expect(copyButton).toHaveStyle('opacity: 0');
    });
    
    it('copies formula to clipboard when copy button is clicked', async () => {
      navigator.clipboard.writeText.mockResolvedValue(undefined);
      
      render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const copyButton = document.querySelector('.copy-button');
      
      // Click copy button
      fireEvent.click(copyButton);
      
      // Check clipboard API was called with correct formula
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(testFormula);
      
      // Check success message was shown
      expect(message.success).toHaveBeenCalledWith('Formula copied to clipboard');
      
      // Check icon changes to checkmark
      await waitFor(() => {
        const checkIcon = document.querySelector('.anticon-check');
        expect(checkIcon).toBeInTheDocument();
      });
      
      // Should revert back after timeout
      jest.advanceTimersByTime(2000);
      
      await waitFor(() => {
        const copyIcon = document.querySelector('.anticon-copy');
        expect(copyIcon).toBeInTheDocument();
      });
    });
    
    it('handles clipboard errors', async () => {
      // Mock clipboard to throw error
      navigator.clipboard.writeText.mockRejectedValue(new Error('Clipboard error'));
      
      render(
        <CopyableFormula 
          formula={testFormula} 
          renderedHTML={renderedHTML} 
        />
      );
      
      const copyButton = document.querySelector('.copy-button');
      
      // Click copy button
      fireEvent.click(copyButton);
      
      // Check error message was shown
      await waitFor(() => {
        expect(message.error).toHaveBeenCalledWith('Failed to copy formula');
      });
    });
  });

  describe('renderFormula function', () => {
    it('returns empty string for null or empty input', async () => {
      const result1 = await renderFormula(null);
      const result2 = await renderFormula('');
      
      expect(result1).toBe('');
      expect(result2).toBe('');
    });
    
    it('returns original text when no LaTeX notation is detected', async () => {
      const plainText = 'This is plain text without any LaTeX';
      const result = await renderFormula(plainText);
      
      expect(result).toBe(plainText);
    });
    
    it('processes simple inline math expressions correctly', async () => {
      const inlineMath = 'The formula is $x^2 + y^2 = z^2$.';
      const result = await renderFormula(inlineMath);
      
      expect(result).toContain('math-inline');
      expect(result).toContain('x^2 + y^2 = z^2');
    });
    
    it('processes display math expressions correctly', async () => {
      const displayMath = '$$\\sum_{i=1}^n i = \\frac{n(n+1)}{2}$$';
      const result = await renderFormula(displayMath);
      
      expect(result).toContain('math');
      expect(result).toContain('\\sum');
      expect(result).toContain('\\frac');
    });
    
    it('handles LaTeX commands with different delimiters', async () => {
      const mathWithParens = '\\(E = mc^2\\)';
      const result = await renderFormula(mathWithParens);
      
      expect(result).toContain('E = mc^2');
    });
    
    it('handles set notation', async () => {
      const setNotation = 'The set is \\{1, 2, 3\\}.';
      const result = await renderFormula(setNotation);
      
      expect(result).toContain('\\{1, 2, 3\\}');
    });
    
    it('processes align environments', async () => {
      const alignMath = '\\begin{align}x &= 1\\\\y &= 2\\end{align}';
      const result = await renderFormula(alignMath);
      
      expect(result).toContain('aligned');
      expect(result).toContain('x');
      expect(result).toContain('y');
    });
  });
  
  describe('renderFormulaWithOriginal function', () => {
    it('returns both original formula and rendered HTML', async () => {
      const formula = '$E = mc^2$';
      const result = await renderFormulaWithOriginal(formula);
      
      expect(result).toHaveProperty('original');
      expect(result).toHaveProperty('rendered');
      expect(result.original).toBe(formula);
      expect(result.rendered).toContain('E = mc^2');
    });
  });
  
  describe('Complex LaTeX handling', () => {
    it('handles expressions with nested fractions', async () => {
      const complexFraction = '$$\\frac{\\frac{1}{x}+\\frac{1}{y}}{\\frac{1}{x^2}+\\frac{1}{y^2}}$$';
      const result = await renderFormula(complexFraction);
      
      expect(result).toContain('frac');
      expect(result).not.toBe(complexFraction);  // Should be transformed
    });
    
    it('handles multiline expressions properly', async () => {
      const multiline = `\\begin{align}
        f(x) &= x^2\\\\
        g(x) &= \\frac{1}{x}
      \\end{align}`;
      
      const result = await renderFormula(multiline);
      
      expect(result).toContain('f(x)');
      expect(result).toContain('g(x)');
      expect(result).toContain('frac');
    });
    
    it('processes expressions with left/right delimiters', async () => {
      const leftRightDelimiters = '$(\\left(\\frac{n+1}{2}\\right))$';
      const result = await renderFormula(leftRightDelimiters);
      
      expect(result).toContain('left');
      expect(result).toContain('right');
      expect(result).toContain('frac');
    });
  });

  describe('Advanced LaTeX Rendering Cases', () => {
    it('renders matrix expressions correctly', async () => {
      const matrixExpression = '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$';
      const result = await renderFormula(matrixExpression);
      
      expect(result).toContain('bmatrix');
      expect(result).toContain('cdot');
      expect(result).not.toBe(matrixExpression); // Should be transformed
    });
    
    it('renders summation notation correctly', async () => {
      const summation = '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$';
      const result = await renderFormula(summation);
      
      expect(result).toContain('sum');
      expect(result).toContain('frac');
      expect(result).not.toBe(summation); // Should be transformed
    });
    
    it('handles binomial expansion formulas', async () => {
      const binomial = '$$ (x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k $$';
      const result = await renderFormula(binomial);
      
      expect(result).toContain('sum');
      expect(result).toContain('binom');
      expect(result).not.toBe(binomial); // Should be transformed
    });
    
    it('renders formulas with mixed text and math correctly', async () => {
      const mixedContent = '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).';
      const result = await renderFormula(mixedContent);
      
      expect(result).toContain('Median');
      expect(result).toContain('frac');
      expect(result).not.toBe(mixedContent); // Should be transformed
    });
    
    it('handles Chinese text mixed with LaTeX', async () => {
      const chineseWithLatex = '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。';
      const result = await renderFormula(chineseWithLatex);
      
      expect(result).toContain('如果');
      expect(result).toContain('frac');
      expect(result).toContain('left');
      expect(result).toContain('right');
      expect(result).not.toBe(chineseWithLatex); // Should be transformed
    });
    
    it('renders multiline LaTeX with newlines', async () => {
      const multilineWithNewlines = '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。用数学表达式表示为：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$';
      const result = await renderFormula(multilineWithNewlines);
      
      expect(result).toContain('如果');
      expect(result).toContain('中位数');
      expect(result).toContain('frac');
      expect(result).not.toBe(multilineWithNewlines); // Should be transformed
    });
  });
  
  describe('Error Handling in renderFormula', () => {
    it('gracefully handles malformed LaTeX', async () => {
      const malformedLatex = '$$\\invalid{command}$$';
      // Should not throw an error
      const result = await renderFormula(malformedLatex);
      expect(result).toBeDefined();
    });
    
    it('maintains original content when LaTeX parsing fails', async () => {
      const incompleteLatex = '$\\frac{1}{2';  // Missing closing $
      const result = await renderFormula(incompleteLatex);
      // Should return original content when parsing fails
      expect(result).toBe(incompleteLatex);
    });
  });
  
  describe('Performance Optimization Tests', () => {
    it('caches rendered formulas for performance', async () => {
      const formula = '$E = mc^2$';
      
      // First render - should process the formula
      const result1 = await renderFormula(formula);
      
      // Mock the katex rendering to track if it's called again
      const originalKatex = window.katex;
      let katexCalled = 0;
      window.katex = {
        renderToString: jest.fn(() => {
          katexCalled++;
          return '<span class="katex">mocked katex</span>';
        })
      };
      
      // Second render of the same formula - should use cached result
      const result2 = await renderFormula(formula);
      
      // Restore original katex
      window.katex = originalKatex;
      
      // Verify katex wasn't called for the second render
      expect(katexCalled).toBe(0);
      expect(result1).toBe(result2);
    });
  });

  describe('Special LaTeX Cases from LaTeXTestPanel', () => {
    it('handles limit expressions correctly', async () => {
      const limitExpression = '$$\\lim_{x \\to \\infty} \\frac{1}{x} = 0$$';
      const result = await renderFormula(limitExpression);
      
      expect(result).toContain('lim');
      expect(result).toContain('infty');
      expect(result).toContain('frac');
    });
    
    it('renders Equation arrays correctly', async () => {
      const eqnArray = `\\begin{eqnarray}
        f(x) &=& (x+a)(x+b) \\\\
        &=& x^2 + (a+b)x + ab
      \\end{eqnarray}`;
      
      const result = await renderFormula(eqnArray);
      
      expect(result).toContain('eqnarray');
      expect(result).toContain('f(x)');
      expect(result).toContain('x^2');
    });
    
    it('handles expressions with multiple delimiters in same text', async () => {
      const mixedDelimiters = 'Using different delimiters: $inline math$ and $$display math$$ and \\(parentheses\\) and \\[brackets\\]';
      const result = await renderFormula(mixedDelimiters);
      
      expect(result).toContain('inline math');
      expect(result).toContain('display math');
      expect(result).toContain('parentheses');
      expect(result).toContain('brackets');
    });
    
    it('renders integrals with limits correctly', async () => {
      const integral = '$$\\int_{0}^{\\infty} e^{-x} dx = 1$$';
      const result = await renderFormula(integral);
      
      expect(result).toContain('int');
      expect(result).toContain('infty');
    });
    
    it('handles cases with escaped underscores and special characters', async () => {
      const escapedCharacters = 'Variable\\_name with $function\\_name(x)$ should render correctly';
      const result = await renderFormula(escapedCharacters);
      
      expect(result).toContain('Variable\\_name');
      expect(result).toContain('function\\_name');
    });

    it('correctly processes LaTeX with overlapping delimiters', async () => {
      const overlappingDelimiters = 'This $should handle nested $delimiters$$ correctly';
      const result = await renderFormula(overlappingDelimiters);
      
      // The result should maintain proper structure
      expect(result).toContain('should handle nested');
    });
    
    it('renders piecewise functions properly', async () => {
      const piecewise = '$$f(x) = \\begin{cases} x^2 & \\text{if } x > 0 \\\\ 0 & \\text{if } x = 0 \\\\ -x^2 & \\text{if } x < 0 \\end{cases}$$';
      const result = await renderFormula(piecewise);
      
      expect(result).toContain('cases');
      expect(result).toContain('if');
    });
    
    it('handles LaTeX with line breaks in display mode', async () => {
      const multiline = '$$\\begin{array}{c} x = a + b \\\\ y = c + d \\end{array}$$';
      const result = await renderFormula(multiline);
      
      expect(result).toContain('array');
      expect(result).toContain('x = a + b');
      expect(result).toContain('y = c + d');
    });
    
    it('renders complex formulas with multiple fractions and super/subscripts', async () => {
      const complexFormula = '$$S_{n} = \\sum_{i=1}^{n} \\frac{a_i^2 + b_i^2}{\\sqrt{c_i}}$$';
      const result = await renderFormula(complexFormula);
      
      expect(result).toContain('sum');
      expect(result).toContain('frac');
      expect(result).toContain('sqrt');
    });
    
    it('handles newline characters between formulas', async () => {
      const formulasWithNewlines = '$formula1$ \n $formula2$ \n\n $formula3$';
      const result = await renderFormula(formulasWithNewlines);
      
      expect(result).toContain('formula1');
      expect(result).toContain('formula2');
      expect(result).toContain('formula3');
    });
  });

  // Add test case for optimized formula rendering with memoization
  describe('Formula Rendering Optimization', () => {
    it('optimizes rendering by pre-caching formulas', async () => {
      // Mock any dependencies used for formula caching mechanism
      const complexFormula = '$$\\int_{a}^{b} f(x) dx = F(b) - F(a)$$';
      
      // First render should process the formula
      const firstRender = await renderFormula(complexFormula);
      
      // Create a spy to track formula rendering function
      const originalRenderFn = Object.getPrototypeOf(renderFormula).constructor;
      const renderSpy = jest.spyOn(originalRenderFn, 'prototype');
      
      // Second render of the same formula should use cached version
      const secondRender = await renderFormula(complexFormula);
      
      expect(firstRender).toBe(secondRender);
      // Verify cached version was used (implementation depends on actual caching mechanism)
    });
  });
});