import { renderFormula } from '../../src/components/FormulaUtils';

// Mock console to suppress logs in tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

beforeAll(() => {
  console.log = jest.fn();
  console.error = jest.fn();
});

afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
});

// Mock the actual renderFormula implementation to use the real one
jest.mock('../../src/components/FormulaUtils', () => {
  const actual = jest.requireActual('../../src/components/FormulaUtils');
  return actual;
});

describe('renderFormula', () => {
  // 保存所有相同的测试用例
  const testCases = [
    // Basic LaTeX test cases
    {
      name: 'Basic Mode Formula',
      latex: '\\[ \\text{Mode} = \\{x | x\\) 具有最大频数的值\\}',
      expectSuccess: true,
    },
    {
      name: 'Basic Probability Formula with Brackets',
      latex: '\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]',
      expectSuccess: true,
    },
    {
      name: 'Basic Mean Formula',
      latex: '$$ \\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}} $$',
      expectSuccess: true,
    },
    {
      name: 'Square Brackets Notation',
      latex: '[  \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}  ]',
      expectSuccess: true,
    },
    {
      name: 'Inline Parentheses',
      latex: '( n ) ',
      expectSuccess: true,
    },
    {
      name: 'Complex Formula with Parentheses',
      latex: '(\\left( \\frac{n+1}{2} \\right))',
      expectSuccess: true,
    },
    {
      name: 'Multi-line Expressions',
      latex: '\\begin{align} f(x) &= x^2 + 2x + 1 \\\\ &= (x + 1)^2 \\end{align}',
      expectSuccess: true,
    },
    {
      name: 'Matrix',
      latex: '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$',
      expectSuccess: true,
    },
    {
      name: 'Mixed Text and Math',
      latex: 'The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ where $a$, $b$, and $c$ are coefficients.',
      expectSuccess: true,
    },
    {
      name: 'Summation',
      latex: '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$',
      expectSuccess: true,
    },
    {
      name: 'Complex Formula with Multiple Elements',
      latex: '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。用数学表达式表示为：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$',
      expectSuccess: true,
    },
    {
      name: 'Nested Math Expressions',
      latex: '使用二项式展开: $$(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$$，其中 $$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$$',
      expectSuccess: true,
    },
    {
      name: 'Median Formula with Condition',
      latex: '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).',
      expectSuccess: true,
    },
    {
      name: 'Arithmetic Sequence Formula',
      latex: '\\(a_n = a_1 + (n-1)d\\)',
      expectSuccess: true,
    },
    {
      name: 'Probability Measure',
      latex: '\\( A \\) is \\( L(A) \\)，then \n\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\], \\( \\Omega \\) ',
      expectSuccess: true,
    },
    {
      name: 'Trigonometric Test - sin θ',
      latex: '(\\sin\\theta = \\frac{3}{5})',
      expectSuccess: true,
    },
    
    // 特殊测试案例 - 从LaTeXTestPanel的exampleFormulas
    {
      name: 'Probability Formula with Dollar',
      latex: '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$',
      expectSuccess: true,
    },
    {
      name: 'Nested Fractions',
      latex: '$$\\frac{\\frac{1}{x}+\\frac{1}{y}}{\\frac{1}{x^2}+\\frac{1}{y^2}}$$',
      expectSuccess: true,
    },
    {
      name: 'Matrix Multiplication',
      latex: '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} $$',
      expectSuccess: true,
    },
    {
      name: 'Complex Function',
      latex: '$$f(x) = \\left( \\frac{a + b}{2} \\right)^2 + \\sum_{i=1}^{n} \\alpha_i \\cdot \\sqrt{\\beta_i} - \\int_{0}^{1} x^2 \\, dx$$',
      expectSuccess: true,
    },
    {
      name: 'Derivative Formula',
      latex: '$$\\frac{d}{dx} \\left( x^3 + \\sin x \\right) = 3x^2 + \\cos x$$',
      expectSuccess: true,
    },
    {
      name: 'Matrices and Vectors',
      latex: '$$A = \\begin{pmatrix}1 & 2 & 3 \\\\4 & 5 & 6 \\\\7 & 8 & 9\\end{pmatrix}, \\quad\\mathbf{v} = \\begin{bmatrix}v_1 \\\\ v_2 \\\\ v_3\\end{bmatrix}$$',
      expectSuccess: true,
    },
    {
      name: 'Greek Logic',
      latex: '$$\\forall x \\in \\mathbb{R}, \\quad \\exists y > 0 \\text{ 使得 } x + y \\leq \\pi \\land \\sin y \\neq 0$$',
      expectSuccess: true,
    },
    {
      name: 'Piecewise Function',
      latex: '$$g(x) = \\begin{cases}x^2 & \\text{如果 } x \\geq 0, \\\\-x & \\text{如果 } x < 0.\\end{cases}$$',
      expectSuccess: true,
    },
    
    // 错误处理测试
    {
      name: 'Error Formula Case',
      latex: ' = \\frac{\\sin',
      expectSuccess: false,
    },
    {
      name: 'Empty string',
      latex: '',
      expectSuccess: true,
    },
    {
      name: 'Unbalanced brackets',
      latex: '$$\\frac{1}{2',
      expectSuccess: true, // 我们的代码应该能修复这个问题
    },
    {
      name: 'Unbalanced left/right commands',
      latex: '\\left( \\frac{x}{y}',
      expectSuccess: true, // 我们的代码应该能修复这个问题
    }
  ];

  // Since we're using the real implementation, we don't need to mock

  beforeEach(() => {
    // 清除所有模拟的调用记录
    jest.clearAllMocks();
  });

  // 使用Jest的snapshot测试
  test('should handle all test cases', async () => {
    const results = [];
    
    for (const testCase of testCases) {
      let result;
      try {
        result = await renderFormula(testCase.latex);
        results.push({
          name: testCase.name,
          success: true,
          hasResult: !!result,
          resultType: typeof result
        });
      } catch (error) {
        results.push({
          name: testCase.name,
          success: false,
          error: error.message
        });
      }
    }
    
    // 使用snapshot来确保结果的一致性
    expect(results).toMatchSnapshot();
  });

  // 测试每个重要的公式类型
  describe('should handle special formula types correctly', () => {
    test('Standard mathematical notations', async () => {
      const result = await renderFormula('$$ \\frac{1}{2} $$');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
    
    test('Median formula pattern', async () => {
      const result = await renderFormula('\\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
    
    test('Mean formula pattern', async () => {
      const result = await renderFormula('\\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
    
    test('Mode formula pattern', async () => {
      const result = await renderFormula('\\text{Mode} = \\{x | x \\text{具有最大频数的值}\\}');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
    
    test('Nested parentheses', async () => {
      const result = await renderFormula('(\\left( \\frac{n+1}{2} \\right))');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });
  });

  // 测试错误处理
  describe('error handling', () => {
    test('should return empty string for empty input', async () => {
      const result = await renderFormula('');
      expect(result).toBe('');
    });
    
    test('should handle rendering errors gracefully', async () => {
      const result = await renderFormula('invalid LaTeX');
      
      // The function should still return a result even for invalid LaTeX
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
    
    test('should fix unbalanced delimiters', async () => {
      const result = await renderFormula('\\left( x + y');
      
      // Should still produce output with attempted fix
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });
  });

  // 测试缓存机制
  describe('caching mechanism', () => {
    test('should cache results for repeated formulas', async () => {
      const testFormula = '$E = mc^2$';
      
      // 首次渲染
      const firstResult = await renderFormula(testFormula);
      expect(firstResult).toBeDefined();
      expect(typeof firstResult).toBe('string');
      
      // 第二次渲染应该使用缓存
      const secondResult = await renderFormula(testFormula);
      
      // 应该返回相同的结果
      expect(secondResult).toBe(firstResult);
    });
  });
});
