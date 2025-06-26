/**
 * Shared LaTeX test cases for use across testing components
 * 
 * This file provides a centralized collection of LaTeX formulas for testing
 * that can be imported by both LaTeXRenderingTest.js and LaTeXTestPanel.jsx
 */

export const laTeXTestCases = [
  {
    id: 'mode-formula-with-error',
    name: 'Mode Formula (with x\\) error)',
    latex: '\n\\[ \\text{Mode} = \\{x | x\\) 具有最大频数的值\\}',
    expectSuccess: true,
    expectedHtml: '',
    description: 'Mode formula with unmatched parenthesis x\\) that needs special handling'
  },
  {
    id: 'mode-formula-correct',
    name: 'Mode Formula (correct)',
    latex: '\\[ \\text{Mode} = \\{x | x \\text{ 具有最大频数的值}\\} \\]',
    expectSuccess: true,
    expectedHtml: '',
    description: 'Correct Mode formula with proper LaTeX syntax'
  },
  {
    id: 'basic-formula-2',
    name: 'Basic Formula',
    latex: '\n\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>L</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo></mrow><mrow><mi>L</mi><mo stretchy="false">(</mo><mi mathvariant="normal">Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></mrow><annotation encoding="application/x-tex">P(A) = \\frac{L(A)}{L(\\Omega)}</annotation></semantics></math></span></span>',
  },
  {
    id: 'basic-formula',
    name: 'Basic Formula',
    latex: '$$ \\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}} $$',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mtext>Mean</mtext><mo>=</mo><mtext>average of all terms</mtext><mo>=</mo><mfrac><mtext>sum of all terms</mtext><mtext>number of terms</mtext></mfrac></mrow><annotation encoding="application/x-tex">\\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}}</annotation></semantics></math></span></span>'
  },
  {
    id: 'square-brackets',
    name: 'Square Brackets Notation',
    latex: '[  \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}  ]',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mtext>Mean</mtext><mo>=</mo><mfrac><mtext>Sum of all values</mtext><mtext>Number of values</mtext></mfrac></mrow><annotation encoding="application/x-tex"> \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}} </annotation></semantics></math></span></span>'
  },
  {
    id: 'inline-parentheses',
    name: 'Inline Parentheses',
    latex: '( n ) ',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'complex-parentheses',
    name: 'Complex Formula with Parentheses',
    latex: '(\\left( \\frac{n+1}{2} \\right))',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'multiline',
    name: 'Multi-line Expressions',
    latex: '\\begin{align} f(x) &= x^2 + 2x + 1 \\\\ &= (x + 1)^2 \\end{align}',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mtable rowspacing="0.25em" columnalign="right" columnspacing=""><mtr><mtd><mstyle scriptlevel="0" displaystyle="true"><mrow><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><mn>2</mn><mi>x</mi><mo>+</mo><mn>1</mn></mrow></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="true"><mrow><mo>=</mo><mo stretchy="false">(</mo><mi>x</mi><mo>+</mo><mn>1</mn><msup><mo stretchy="false">)</mo><mn>2</mn></msup></mrow></mstyle></mtd></mtr></mtable><annotation encoding="application/x-tex">\\begin{aligned} f(x) = x^2 + 2x + 1  \\\\  = (x + 1)^2 \\end{aligned}</annotation></semantics></math></span></span>'
  },
  {
    id: 'matrix',
    name: 'Matrix',
    latex: '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>a</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>b</mi></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>c</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>d</mi></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow><mo>⋅</mo><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>e</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>f</mi></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>g</mi></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mi>h</mi></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow><mo>=</mo><mrow><mo fence="true">[</mo><mtable rowspacing="0.16em" columnalign="center center" columnspacing="1em"><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>a</mi><mi>e</mi><mo>+</mo><mi>b</mi><mi>g</mi></mrow></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>a</mi><mi>f</mi><mo>+</mo><mi>b</mi><mi>h</mi></mrow></mstyle></mtd></mtr><mtr><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>c</mi><mi>e</mi><mo>+</mo><mi>d</mi><mi>g</mi></mrow></mstyle></mtd><mtd><mstyle scriptlevel="0" displaystyle="false"><mrow><mi>c</mi><mi>f</mi><mo>+</mo><mi>d</mi><mi>h</mi></mrow></mstyle></mtd></mtr></mtable><mo fence="true">]</mo></mrow></mrow>'
  },
  {
    id: 'mixed-text-math',
    name: 'Mixed Text and Math',
    latex: 'The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ where $a$, $b$, and $c$ are coefficients.',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'summation',
    name: 'Summation',
    latex: '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$',
    expectSuccess: true,
    expectedHtml: '<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><msubsup><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>n</mi></msubsup><mi>i</mi><mo>=</mo><mfrac><mrow><mi>n</mi><mo stretchy="false">(</mo><mi>n</mi><mo>+</mo><mn>1</mn><mo stretchy="false">)</mo></mrow><mn>2</mn></mfrac></mrow><annotation encoding="application/x-tex">\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}</annotation></semantics></math></span></span>'
  },
  {
    id: 'complex-multiple',
    name: 'Complex Formula with Multiple Elements',
    latex: '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。用数学表达式表示为：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'nested-math',
    name: 'Nested Math Expressions',
    latex: '使用二项式展开: $$(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$$，其中 $$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$$',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'median-condition',
    name: 'Median Formula with Condition',
    latex: '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'arithmetic-sequence',
    name: 'Arithmetic Sequence Formula',
    latex: '\\(a_n = a_1 + (n-1)d\\)',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'probability-measure',
    name: 'Probability Measure',
    latex: '\\( A \\) is \\( L(A) \\)，then \n\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\], \\( \\Omega \\) ',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'test_sin_theta',
    name: 'Trigonometric Test - sin θ',
    latex: '(\\sin\\theta = \\frac{3}{5})',
    description: 'Trigonometric function with fraction in parentheses',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'test_error_case',
    name: 'Error Formula Case',
    latex: ' = \\frac{\\sin',
    description: 'Incomplete LaTeX formula for error handling testing',
    expectSuccess: false,
    expectedHtml: ''
  },
  {
    id: 'mode-formula-chinese',
    name: 'Mode Formula (Chinese)',
    latex: '\\[ \\text{众数} = \\{x | x 具有最大频数的值\\} \\]',
    description: 'Mode formula with Chinese text',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'simple-letter-parentheses',
    name: 'Simple Letter in Parentheses',
    latex: '( x )',
    description: 'Simple mathematical variable in parentheses',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'fraction-in-parentheses',
    name: 'Fraction in Double Parentheses',
    latex: '(\\left( \\frac{a+b}{c} \\right))',
    description: 'Fraction wrapped in double parentheses with left/right commands',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'mean-formula-display',
    name: 'Mean Formula (Display Mode)',
    latex: '\\[ \\text{Mean} = \\frac{\\sum_{i=1}^{n} x_i}{n} \\]',
    description: 'Standard mean formula with summation',
    expectSuccess: true,
    expectedHtml: ''
  },
  {
    id: 'probability-omega-space',
    name: 'Probability with Omega (with space)',
    latex: '\\[ P(A) = \\frac{L(A)}{L(\\Omega )} \\]',
    description: 'Probability formula with space after Omega',
    expectSuccess: true,
    expectedHtml: ''
  }
];

/**
 * Get a test case by ID
 * @param {string} id - The ID of the test case to retrieve
 * @returns {Object|undefined} The test case with the specified ID, or undefined if not found
 */
export const getTestCaseById = (id) => {
  return laTeXTestCases.find(testCase => testCase.id === id);
};

/**
 * Get legacy test case ID mapping (for LaTeXTestPanel)
 * This helps maintain backward compatibility with legacy case IDs
 */
export const legacyIdMapping = {
  'case1': 'basic-formula',
  'case2': 'square-brackets',
  'case3': 'inline-parentheses',
  'case4': 'complex-parentheses',
  'case5': 'multiline',
  'case6': 'matrix',
  'case7': 'mixed-text-math',
  'case8': 'summation',
  'case9': 'complex-multiple',
  'case10': 'nested-math',
  'case11': 'median-condition',
  'case12': 'arithmetic-sequence',
  'case21': 'probability-measure',
  'case22': 'test_sin_theta',
  'case23': 'test_error_case'
};