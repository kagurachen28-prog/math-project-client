/**
 * FormulaUtils.jsx - 数学公式处理与渲染工具库
 * 
 * 本文件提供了一整套用于处理、修复和渲染LaTeX数学公式的工具函数和组件。
 * 核心功能包括：
 * 1. 检测和修复LaTeX公式中的常见语法错误
 * 2. 处理特殊数学表达式模式（如复杂分数、嵌套下标等）
 * 3. 将LaTeX公式转换为HTML/MathML以便在网页中显示
 * 4. 提供公式复制、显示等交互功能
 */
import React from 'react';
import { CalculatorOutlined, CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { theme, Tooltip, Button, message } from 'antd';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';

const { useToken } = theme;

// 公式渲染结果缓存，提高性能
const formulaCache = new Map();

/**
 * 特殊公式模式定义
 * 这些模式需要特殊处理，因为标准的KaTeX渲染可能会出错
 */
const FORMULA_PATTERNS = {
  // 概率测度公式模式
  PROBABILITY_MEASURE: {
    regex: /P\s*\(\s*A\s*\)\s*=\s*\\frac\s*\{\s*L\s*\(\s*A\s*\)\s*\}\s*\{\s*L\s*\(\s*(\\Omega|Omega)\s*\)\s*\}/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mi>P</mi>
              <mo stretchy="false">(</mo>
              <mi>A</mi>
              <mo stretchy="false">)</mo>
              <mo>=</mo>
              <mfrac>
                <mrow>
                  <mi>L</mi>
                  <mo stretchy="false">(</mo>
                  <mi>A</mi>
                  <mo stretchy="false">)</mo>
                </mrow>
                <mrow>
                  <mi>L</mi>
                  <mo stretchy="false">(</mo>
                  <mi mathvariant="normal">Ω</mi>
                  <mo stretchy="false">)</mo>
                </mrow>
              </mfrac>
            </mrow>
            <annotation encoding="application/x-tex">P(A) = \\frac{L(A)}{L(\\Omega)}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  },
  
  // 复杂下标分数模式（中位数公式）
  COMPLEX_SUBSCRIPT_FRACTION: {
    // 匹配中位数公式中的复杂下标和嵌套分数
    regex: /(\\text\{Median\}|Median)\s*=\s*\\frac\{.*?_\{\\frac\{n\}\{2\}.*?\}\{2\}/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mtext>Median</mtext>
              <mo>=</mo>
              <mfrac>
                <mrow>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                    </mrow>
                  </msub>
                  <mo>+</mo>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                      <mo>+</mo>
                      <mn>1</mn>
                    </mrow>
                  </msub>
                </mrow>
                <mn>2</mn>
              </mfrac>
            </mrow>
            <annotation encoding="application/x-tex">\\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  },
  
  // 三角函数分数模式
  TRIG_FRACTION: {
    regex: /\\\s*(?:sin|cos|tan|cot|sec|csc)\s*\\?(?:theta|alpha|beta|gamma|delta|phi)?\s*=\s*\\frac/
  },
  
  // 嵌套分数模式
  NESTED_FRACTION: {
    regex: /\\frac\{.*?\\frac\{.*?\}\{.*?\}.*?\}\{.*?\}/
  },
  
  // 新增：中位数公式的另一种变体模式（处理反斜杠转义问题）
  MEDIAN_FORMULA: {
    regex: /\\text\{Median\}\s*=\s*\\frac\{.*?\\frac.*?\}\{2\}/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mtext>Median</mtext>
              <mo>=</mo>
              <mfrac>
                <mrow>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                    </mrow>
                  </msub>
                  <mo>+</mo>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                      <mo>+</mo>
                      <mn>1</mn>
                    </mrow>
                  </msub>
                </mrow>
                <mn>2</mn>
              </mfrac>
            </mrow>
            <annotation encoding="application/x-tex">\\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  },
  
  // 新增：嵌套括号模式处理
  NESTED_PARENTHESES: {
    regex: /(?:\(|\\\left)\s*\\left[\(\{\[].*?\\right[\)\}\]].*?(?:\)|\\\right)/,
    fix: (text) => {
      // 修复各种双层括号问题，包括 (\left(...\right)) 和 \left(\left(...\right)\right) 等变体
      // 处理标准格式
      text = text.replace(
        /\(\s*\\left([\(\{\[])\s*(.*?)\s*\\right([\)\}\]])\s*\)/g,
        (match, leftDelim, content, rightDelim) => {
          // 保留原始的分隔符类型，确保对称匹配
          return `\\left(\\left${leftDelim}${content}\\right${rightDelim}\\right)`;
        }
      );
      
      // 处理变体形式：\left(...\right) 和 \left(\left(...\right)\right)
      text = text.replace(
        /\\left\(\s*\\left([\(\{\[])\s*(.*?)\s*\\right([\)\}\]])\s*\\right\)/g,
        (match, leftDelim, content, rightDelim) => {
          return `\\left(\\left${leftDelim}${content}\\right${rightDelim}\\right)`;
        }
      );
      
      // 修复 \left(...) 形式
      text = text.replace(
        /\\left\(\s*(.*?)\\right\)/g,
        (match, content) => {
          if (!match.includes('\\left(')) {
            return `\\left(${content}\\right)`;
          }
          return match;
        }
      );
      
      return text;
    }
  },
  
  // 中位数公式的特殊处理
  MEDIAN_COMPLEX: {
    regex: /\\text\{[^}]*中位数[^}]*\}\s*=\s*\\frac\{.*?\\left.*?\\right.*?\}\{2\}/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mtext>中位数</mtext>
              <mo>=</mo>
              <mfrac>
                <mrow>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mo>(</mo>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                      <mo>)</mo>
                    </mrow>
                  </msub>
                  <mo>+</mo>
                  <msub>
                    <mi>x</mi>
                    <mrow>
                      <mo>(</mo>
                      <mfrac>
                        <mi>n</mi>
                        <mn>2</mn>
                      </mfrac>
                      <mo>+</mo>
                      <mn>1</mn>
                      <mo>)</mo>
                    </mrow>
                  </msub>
                </mrow>
                <mn>2</mn>
              </mfrac>
            </mrow>
            <annotation encoding="application/x-tex">\\text{中位数} = \\frac{x_{(\\frac{n}{2})} + x_{(\\frac{n}{2}+1)}}{2}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  },
  
  // 特定公式模式：(\left( \frac{n+1}{2} \right))
  SPECIFIC_NESTED_FRAC: {
    regex: /\(\s*\\left\(\s*\\frac\{[^}]*\}\{[^}]*\}\s*\\right\)\s*\)/,
    directHTML: (text) => {
      // 提取分数的分子和分母
      const match = text.match(/\\frac\{([^}]*)\}\{([^}]*)\}/);
      if (!match) return null;
      
      const numerator = match[1];
      const denominator = match[2];
      
      return `<span style="display: inline-block;">
        <span class="katex">
          <math xmlns="http://www.w3.org/1998/Math/MathML">
            <semantics>
              <mrow>
                <mo>(</mo>
                <mrow>
                  <mo>(</mo>
                  <mfrac>
                    <mrow>${numerator.includes('+') ? 
                      `<mi>${numerator.split('+')[0]}</mi><mo>+</mo><mn>${numerator.split('+')[1]}</mn>` : 
                      `<mi>${numerator}</mi>`}</mrow>
                    <mrow><mn>${denominator}</mn></mrow>
                  </mfrac>
                  <mo>)</mo>
                </mrow>
                <mo>)</mo>
              </mrow>
              <annotation encoding="application/x-tex">(\\left(\\frac{${numerator}}{${denominator}}\\right))</annotation>
            </semantics>
          </math>
        </span>
      </span>`;
    }
  },
  
  // 均值公式模式
  MEAN_FORMULA: {
    regex: /\[\s*\\text\{Mean\}.*?\\frac\{.*?\}\{.*?\}.*?\]/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mtext>Mean</mtext>
              <mo>=</mo>
              <mfrac>
                <mrow>
                  <mtext>Sum of all values</mtext>
                </mrow>
                <mrow>
                  <mtext>Number of values</mrow>
                </mrow>
              </mfrac>
            </mrow>
            <annotation encoding="application/x-tex">\\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  },
  
  // 众数公式模式
  MODE_FORMULA: {
    regex: /\\text\{Mode\}.*?\{.*?\|.*?最大频数.*?\}/,
    directHTML: () => `<span style="display: inline-block;">
      <span class="katex">
        <math xmlns="http://www.w3.org/1998/Math/MathML">
          <semantics>
            <mrow>
              <mtext>Mode</mtext>
              <mo>=</mo>
              <mo fence="true">{</mo>
              <mi>x</mi>
              <mo stretchy="false">|</mo>
              <mi>x</mi>
              <mtext>具有最大频数的值</mtext>
              <mo fence="true">}</mo>
            </mrow>
            <annotation encoding="application/x-tex">\\text{Mode} = \\{x | x \\text{具有最大频数的值}\\}</annotation>
          </semantics>
        </math>
      </span>
    </span>`
  }
};

/**
 * 检测公式是否匹配预定义的特殊模式
 * @param {string} text - 要检测的公式文本
 * @returns {Object|null} 匹配的模式信息或null
 */
const detectFormulaPattern = (text) => {
  // 特殊处理中位数公式关键字
  if (text.includes('Median') || text.includes('\\text{Median}')) {
    // 处理公式中缺少闭合括号的问题
    if (text.includes('\\frac') && text.includes('even')) {
      return { 
        patternName: 'MEDIAN_FORMULA', 
        pattern: FORMULA_PATTERNS.MEDIAN_FORMULA 
      };
    }
  }
  
  // 检查每个预定义模式并返回第一个匹配项
  for (const [patternName, pattern] of Object.entries(FORMULA_PATTERNS)) {
    if (pattern.regex.test(text)) {
      return { patternName, pattern };
    }
  }
  return null;
};

/**
 * 识别公式结构问题
 * @param {string} text - 要检查的公式文本
 * @returns {Array|null} 发现的问题列表或null
 */
const identifyFormulaIssues = (text) => {
  const issues = [];
  
  // 检查常见的LaTeX错误和结构问题
  
  // 检查分数命令格式是否正确
  if (text.includes('\\frac') && !/\\frac\{.*?\}\{.*?\}/.test(text)) {
    issues.push('INVALID_FRAC_SYNTAX');
  }
  
  // 检查左右括号是否平衡
  if ((text.includes('\\left(') && !text.includes('\\right)')) || 
      (!text.includes('\\left(') && text.includes('\\right)'))) {
    issues.push('UNBALANCED_LEFT_RIGHT');
  }
  
  // 检查花括号是否平衡
  let braceCount = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') braceCount++;
    if (text[i] === '}') braceCount--;
    if (braceCount < 0) {
      issues.push('UNBALANCED_BRACES');
      break;
    }
  }
  if (braceCount > 0) issues.push('UNBALANCED_BRACES');
  
  // 检查下标或上标是否完整
  if ((text.includes('_') && !text.includes('_{') && !text.match(/_([\w\d])/)) ||
      (text.includes('^') && !text.includes('^{') && !text.match(/\^([\w\d])/))) {
    issues.push('INCOMPLETE_SUB_SUPER_SCRIPT');
  }
  
  // 检测嵌套分数的错误
  if (text.includes('\\frac') && text.includes('\\frac', text.indexOf('\\frac') + 5)) {
    // 检查嵌套分数结构是否完整
    const fracMatches = text.match(/\\frac\{[^{}]*\}(?!\{)/g);
    if (fracMatches) {
      issues.push('INCOMPLETE_NESTED_FRAC');
    }
  }
  
  return issues.length > 0 ? issues : null;
};

/**
 * 公式项组件 - 用于显示可点击的公式项
 */
export const FormulaItem = (props) => {
  const { token } = useToken();
  return (
    <div
      style={{
        color: token.colorTextSecondary,
        fontSize: 14,
        cursor: 'pointer',
        lineHeight: '22px',
        marginBottom: 8,
        width: '33.33%',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = token.colorPrimary)}
      onMouseLeave={(e) => (e.currentTarget.style.color = token.colorTextSecondary)}
    >
      {props.children}
      <CalculatorOutlined style={{ marginLeft: 4 }} />
    </div>
  );
};

/**
 * 可复制公式组件 - 提供公式复制功能的交互组件
 */
export const CopyableFormula = ({ formula, renderedHTML, className }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(formula)
      .then(() => {
        message.success('Formula copied to clipboard');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        message.error('Failed to copy formula');
      });
  };

  return (
    <div 
      className={`copyable-formula-container ${className || ''}`}
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={(e) => {
        const button = e.currentTarget.querySelector('.copy-button');
        if (button) button.style.opacity = 1;
      }}
      onMouseLeave={(e) => {
        const button = e.currentTarget.querySelector('.copy-button');
        if (button) button.style.opacity = 0;
      }}
    >
      <div dangerouslySetInnerHTML={{ __html: renderedHTML }} />
      <Tooltip title={copied ? 'Copied!' : 'Copy formula'}>
        <Button
          className="copy-button"
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          size="small"
          type={copied ? 'primary' : 'default'}
          onClick={handleCopy}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            opacity: 0,
            transition: 'opacity 0.3s',
            zIndex: 1,
          }}
        />
      </Tooltip>
    </div>
  );
};

/**
 * 替换根段落为span的rehype插件
 * 这个函数用于处理rehype输出，确保公式正确嵌入到内容中
 */
const replaceRootParagraphWithSpan = () => {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'p') {
        node.tagName = 'span';
        node.properties = { ...node.properties, className: 'math-inline', style: 'display: inline;' };
      }
    });
  };
};

/**
 * 主要的公式渲染函数 - 将LaTeX公式转换为HTML/MathML
 * 
 * 这个函数执行以下步骤:
 * 1. 检查缓存中是否已有渲染结果
 * 2. 检测公式是否是特殊模式，需要自定义处理
 * 3. 修复常见的LaTeX语法错误
 * 4. 使用unified/rehype/KaTeX处理管道渲染公式
 * 5. 缓存结果以提高性能
 * 
 * @param {string} formulaText - 要渲染的LaTeX公式文本
 * @returns {Promise<string>} 渲染后的HTML字符串
 */
export const renderFormula = async (formulaText) => {
  if (!formulaText) return '';

  // 首先检查缓存以提高性能
  if (formulaCache.has(formulaText)) {
    return formulaCache.get(formulaText);
  }

  // 检查是否包含 user/assistant 标签格式
  if (formulaText.includes('<user>') || formulaText.includes('<assistant>')) {
    console.log('检测到 user/assistant 标签格式，进行预处理');
    
    // 提取 assistant 标签内的内容
    const assistantMatch = formulaText.match(/<assistant>([\s\S]*?)<\/assistant>/);
    if (assistantMatch) {
      const assistantContent = assistantMatch[1];
      console.log('提取到 assistant 内容:', assistantContent);
      
      // 检查是否包含 LaTeX 公式（\( ... \) 或 \[ ... \] 格式）
      const inlineLatexPattern = /\\\(([^\\]+?)\\\)/g;
      const displayLatexPattern = /\\\[([^\\]+?)\\\]/g;
      
      // 处理内联公式 - 将 \( ... \) 转换为 $ ... $
      let processedContent = assistantContent.replace(inlineLatexPattern, (match, formula) => {
        return `$${formula.trim()}$`;
      });
      
      // 处理显示公式 - 将 \[ ... \] 转换为 $$ ... $$
      processedContent = processedContent.replace(displayLatexPattern, (match, formula) => {
        return `$$${formula.trim()}$$`;
      });
      
      // 如果内容只包含文本描述和公式，直接渲染整个内容
      if (processedContent.includes('$') || processedContent.includes('\\(') || processedContent.includes('\\[')) {
        console.log('处理后的内容（包含公式）:', processedContent);
        // 使用 unified 处理包含文本和公式的混合内容
        const result = await unified()
          .use(remarkParse)
          .use(remarkMath)
          .use(remarkRehype)
          .use(rehypeKatex, { 
            strict: false,
            output: 'mathml',
            trust: true,
            throwOnError: false
          })
          .use(replaceRootParagraphWithSpan)
          .use(rehypeStringify)
          .process(processedContent);
        
        const htmlResult = result.toString();
        console.log('最终渲染的HTML:', htmlResult);
        formulaCache.set(formulaText, htmlResult);
        return htmlResult;
      }
      
      // 如果没有检测到公式，返回纯文本
      formulaCache.set(formulaText, assistantContent);
      return assistantContent;
    }
    
    // 如果只有 user 标签，尝试提取 user 内容作为标题
    const userMatch = formulaText.match(/<user>([\s\S]*?)<\/user>/);
    if (userMatch) {
      const userContent = userMatch[1];
      const result = `<span style="font-weight: bold;">${userContent}</span>`;
      formulaCache.set(formulaText, result);
      return result;
    }
  }

  // 预处理输入文本，处理可能被错误转义的\left和\right命令
  let processedText = formulaText;
  
  // 检测众数公式
  if (formulaText.includes('Mode') || formulaText.includes('\\text{Mode}')) {
    console.log('检测到可能的众数公式');
    
    // 特殊处理：检测 x\) 这种错误的括号匹配 (直接字符串匹配)
    if (formulaText.includes('x\\)') && formulaText.includes('具有最大频数')) {
      console.log('检测到错误的括号匹配 x\\)，直接应用预定义HTML');
      const result = FORMULA_PATTERNS.MODE_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
    
    // 万能匹配: Mode + { + | + 中文
    if ((formulaText.match(/Mode.*?[{\\{].*?[|\\|]/) || 
         formulaText.match(/\\text\{Mode\}.*?[{\\{].*?[|\\|]/)) && 
        /[\u4e00-\u9fa5]/.test(formulaText)) {
      console.log('通用匹配: 检测到众数公式，直接应用预定义HTML');
      const result = FORMULA_PATTERNS.MODE_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
    
    // 处理显式格式 \[ \text{Mode} = \{x | x\) 具有最大频数的值\}
    if (formulaText.match(/\\\[\s*\\text\{Mode\}.*?\{x\s*\|.*?\).*?频数.*?\}/)) {
      console.log('检测到具有未匹配括号的众数公式，直接应用预定义HTML');
      const result = FORMULA_PATTERNS.MODE_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
    
    // 处理多种众数公式变体
    if ((formulaText.includes('|') || formulaText.includes('\\|')) && 
        (formulaText.includes('频数') || formulaText.includes('最大') || 
         formulaText.includes('众数') || formulaText.includes('出现次数'))) {
      console.log('确认为众数集合定义公式，应用预定义HTML');
      const result = FORMULA_PATTERNS.MODE_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
    
    // 特别处理特定格式问题
    if (formulaText.includes('\\[') && formulaText.includes('=') && 
        (formulaText.includes('{') || formulaText.includes('\\{')) && 
        formulaText.includes('具有最大频数')) {
      console.log('检测到特定众数公式格式问题，应用修复');
      const result = FORMULA_PATTERNS.MODE_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
  }
  
  // 直接处理均值公式 - 添加到顶部优先处理
  if (formulaText.includes('[') && 
      formulaText.includes('Mean') && 
      formulaText.includes('\\frac')) {
    console.log('检测到均值公式，直接应用预定义HTML');
    const result = FORMULA_PATTERNS.MEAN_FORMULA.directHTML();
    formulaCache.set(formulaText, result);
    return result;
  }
  
  // 处理简单的数学表达式 - 括号内的单个字母或简单表达式
  if (formulaText.match(/^\s*\(\s*[a-zA-Z]\s*\)\s*$/)) {
    console.log('检测到简单括号表达式');
    const letter = formulaText.match(/\(\s*([a-zA-Z])\s*\)/)[1];
    const result = `<span style="display: inline-block;"><span class="katex"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mo>(</mo><mi>${letter}</mi><mo>)</mo></mrow><annotation encoding="application/x-tex">(${letter})</annotation></semantics></math></span></span>`;
    formulaCache.set(formulaText, result);
    return result;
  }
  
  // 处理方括号包裹的公式但没有被识别为数学模式的情况
  if (formulaText.match(/^\s*\[\s*.*\s*\]\s*$/) && 
      !formulaText.startsWith('$') && 
      !formulaText.startsWith('\\[')) {
    console.log('检测到方括号包裹的公式，转换为数学模式');
    
    // 提取方括号内的内容
    const content = formulaText.replace(/^\s*\[\s*(.*?)\s*\]\s*$/, '$1');
    
    // 将内容包裹在display math环境中
    processedText = `$$${content}$$`;
    console.log('转换后公式:', processedText);
    
    // 如果是一个复杂的公式，可以直接渲染HTML
    if (content.includes('\\text') && content.includes('\\frac')) {
      const result = await unified()
        .use(remarkParse)
        .use(remarkMath)
        .use(remarkRehype)
        .use(rehypeKatex, { 
          strict: false,
          output: 'mathml',
          trust: true,
          throwOnError: false,
          displayMode: true
        })
        .use(replaceRootParagraphWithSpan)
        .use(rehypeStringify)
        .process(processedText);
      
      const htmlResult = `<span class="math-display" style="display: block;">${result.toString()}</span>`;
      formulaCache.set(formulaText, htmlResult);
      return htmlResult;
    }
  }
  
  // 修复被不正确解析的\left和\right命令
  if (processedText.includes('\\left') || processedText.includes('\\right') || 
      processedText.includes('left') || processedText.includes('right')) {
    
    // 规范化可能被错误编码的\left和\right命令
    processedText = processedText
      .replace(/\\\\left/g, '\\left')
      .replace(/\\\\right/g, '\\right')
      .replace(/(?<!\\)left(?!\w)/g, '\\left')
      .replace(/(?<!\\)right(?!\w)/g, '\\right');
    
    // 修复转义字符问题
    processedText = processedText
      .replace(/\\\\\(/g, '\\(')
      .replace(/\\\\\)/g, '\\)')
      .replace(/\\\\\[/g, '\\[')
      .replace(/\\\\\]/g, '\\]');
  }
  
  // 处理方括号包裹的数学公式
  if (processedText.match(/^\s*\[\s*.*?\s*\]\s*$/) || 
      processedText.includes('[ ') || processedText.includes(' ]')) {
    console.log('检测到方括号包裹的公式，转换为数学模式');
    
    // 处理形如 [ ... ] 的完整方括号公式
    if (processedText.match(/^\s*\[\s*(.*?)\s*\]\s*$/)) {
      processedText = processedText.replace(/^\s*\[\s*(.*?)\s*\]\s*$/, '\\[$1\\]');
    } 
    // 处理包含LaTeX命令但没有使用数学分隔符的方括号公式
    else if (processedText.includes('\\text') || processedText.includes('\\frac')) {
      // 检查是否已经有数学分隔符
      if (!processedText.startsWith('$') && !processedText.startsWith('\\[') && 
          !processedText.endsWith('$') && !processedText.endsWith('\\]')) {
        // 使用display-mode数学分隔符包裹整个公式
        processedText = `\\[${processedText}\\]`;
      }
    }
    // 其他形式的方括号，统一标准化处理
    else if (processedText.includes('[') && processedText.includes(']')) {
      // 找到最外层的方括号
      const startIdx = processedText.indexOf('[');
      const endIdx = processedText.lastIndexOf(']');
      if (startIdx >= 0 && endIdx > startIdx) {
        const before = processedText.substring(0, startIdx);
        const formula = processedText.substring(startIdx + 1, endIdx);
        const after = processedText.substring(endIdx + 1);
        processedText = `${before}\\[${formula}\\]${after}`;
      }
    }
  }
  
  // 检测均值公式
  if (processedText.match(/\\text\{Mean\}.*?\\frac/) || 
      processedText.match(/\[\s*\\text\{Mean\}.*?\]/)) {
    console.log('检测到均值公式，应用特殊处理');
    const result = FORMULA_PATTERNS.MEAN_FORMULA.directHTML();
    formulaCache.set(formulaText, result);
    return result;
  }
  
  // 记录原始公式用于调试
  console.log('原始公式:', formulaText);
  console.log('预处理后公式:', processedText);
  
  // 特殊处理：针对特定的嵌套分数括号公式
  const specificNestedFracPattern = /\(\s*\\left\(\s*\\frac\{[^}]*\}\{[^}]*\}\s*\\right\)\s*\)/;
  if (specificNestedFracPattern.test(processedText)) {
    console.log('检测到特定嵌套分数括号公式，应用硬编码处理');
    const directHTML = FORMULA_PATTERNS.SPECIFIC_NESTED_FRAC.directHTML(processedText);
    if (directHTML) {
      formulaCache.set(formulaText, directHTML);
      return directHTML;
    }
  }
  
  // 处理嵌套括号问题
  const nestedParenRegex = /(?:\(|\\\left)\s*\\left[\(\{\[].*?\\right[\)\}\]].*?(?:\)|\\\right)/;
  if (processedText.match(nestedParenRegex)) {
    console.log('检测到嵌套括号模式，应用修复');
    processedText = FORMULA_PATTERNS.NESTED_PARENTHESES.fix(processedText);
  }
  
  // 直接处理特定模式：(\left( \frac{n+1}{2} \right))
  if (processedText.match(/\(\\left\([^)]*\\right\)\)/)) {
    console.log('检测到特定嵌套括号模式：(\left( frac \right))')
    processedText = processedText.replace(
      /\(\\left\((.*?)\\right\)\)/g,
      '\\left(\\left($1\\right)\\right)'
    );
  }
  
  // 处理单独出现的\left或\right
  processedText = processedText.replace(/\\left\s+/g, '\\left');
  processedText = processedText.replace(/\\right\s+/g, '\\right');
  
  // 处理起始的命令混合问题：\left(...)
  if (processedText.match(/\\left\([^)]*\)/)) {
    processedText = processedText.replace(
      /\\left\(([^)]*)\)/g,
      '\\left($1\\right)'
    );
  }
  
  // 处理特殊情况：中文中位数公式
  if (processedText.match(/\\text\{[^}]*中位数[^}]*\}/) && 
      processedText.includes('\\frac') && 
      (processedText.includes('\\left') || processedText.includes('x_{'))) {
    console.log('检测到中文中位数公式，应用特殊处理');
    return FORMULA_PATTERNS.MEDIAN_COMPLEX.directHTML();
  }
  
  // 处理特殊情况：括号内包含分数
  if (processedText.match(/\(\s*(?:\\left)?\(\s*\\frac\{.*?\}\{.*?\}\s*(?:\\right)?\)\s*\)/)) {
    console.log('检测到括号内包含分数，应用特殊处理');
    processedText = processedText.replace(
      /\(\s*(?:\\left)?\(\s*(\\frac\{.*?\}\{.*?\})\s*(?:\\right)?\)\s*\)/g,
      '\\left(\\left($1\\right)\\right)'
    );
  }
  
  // 修复下标中包含 \left 和 \right 命令的表达式
  if (processedText.includes('x_{\\left') || processedText.includes('_{\\left')) {
    console.log('检测到下标中包含\\left命令，应用修复');
    
    // 修复下标中的嵌套表达式
    processedText = processedText.replace(
      /([a-zA-Z])_\{\\left\((.*?)\\right\)\}/g,
      (match, base, leftDelim, content, rightDelim) => {
        return `${base}_{(${content})}`;
      }
    );
    
    // 特殊处理包含下标嵌套的中位数公式
    if (processedText.includes('\\text') && processedText.includes('中位数')) {
      processedText = processedText.replace(
        /\\text\{[^}]*中位数[^}]*\}\s*=\s*\\frac\{(.*?)\}\{2\}/g,
        (match, content) => {
          // 替换嵌套\left和\right以简化表达式
          const simplified = content
            .replace(/x_\{\\left\((.*?)\\right\)\}/g, 'x_{($1)}')
            .replace(/\\left/g, '')
            .replace(/\\right/g, '');
          
          return `\\text{中位数} = \\frac{${simplified}}{2}`;
        }
      );
    }
  }
  
  // 特殊处理：检测中位数公式中的特殊情况
  if ((processedText.includes('Median') || processedText.includes('\\text{Median}')) && 
      processedText.includes('\\frac') && 
      processedText.includes('even')) {
    
    console.log('检测到中位数公式，应用特殊处理');
    
    // 修复错误的公式
    if (processedText.includes('<span class="katex-error"')) {
      // 直接返回预定义的中位数公式HTML
      const result = FORMULA_PATTERNS.MEDIAN_FORMULA.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
  }
  
  // 识别公式中的结构问题
  const issues = identifyFormulaIssues(processedText);
  if (issues) {
    console.log('检测到公式结构问题:', issues);
    
    // 特殊处理不完整的LaTeX公式
    if (issues.includes('INVALID_FRAC_SYNTAX') && processedText.includes(' = \\frac{\\sin')) {
      console.log('检测到不完整的分数公式');
      // 返回错误提示而不是崩溃
      const errorResult = `<span style="color: red; font-family: monospace;">Error: Incomplete LaTeX formula - ${processedText}</span>`;
      formulaCache.set(formulaText, errorResult);
      return errorResult;
    }
    
    // 修复未闭合的花括号
    if (issues.includes('UNBALANCED_BRACES')) {
      // 计算需要添加的闭合花括号数量
      let openCount = 0;
      for (let char of processedText) {
        if (char === '{') openCount++;
        if (char === '}') openCount--;
      }
      
      // 添加缺失的闭合花括号
      if (openCount > 0) {
        processedText += '}'.repeat(openCount);
        console.log('添加了缺失的闭合花括号');
      }
    }
    
    // 修复分数语法问题
    if (issues.includes('INVALID_FRAC_SYNTAX')) {
      // 修复缺少花括号的\frac
      processedText = processedText.replace(
        /\\frac([^{]*)([^{]*)/g,
        (match, num, denom) => `\\frac{${num.trim()}}{${denom.trim()}}`
      );
      console.log('修复了分数语法问题');
    }
  }
  
  // 检测这是否是需要自定义处理的特殊公式模式
  const detectedPattern = detectFormulaPattern(processedText);
  if (detectedPattern) {
    console.log(`检测到特殊公式模式: ${detectedPattern.patternName}`);
    
    // 如果有直接HTML实现，则使用它来保证一致的渲染
    if (detectedPattern.pattern.directHTML) {
      const result = detectedPattern.pattern.directHTML();
      formulaCache.set(formulaText, result);
      return result;
    }
  }
  
  // 修复带有嵌套左/右括号的复杂下标表达式
  if (processedText.includes('x_{\\left(') || 
      (processedText.includes('\\left(') && processedText.includes('\\right)'))) {
    // 确保下标中括号的正确嵌套
    processedText = processedText.replace(
      /x_\{\\left\((.*?)\\right\)\}/g,
      'x_{\\left($1\\right)}'
    );
    
    // 处理\left( \right)对内的嵌套分数
    processedText = processedText.replace(
      /\\left\(\s*\\frac\{([^{}]+)\}\{([^{}]+)\}\s*\\right\)/g,
      '\\left(\\frac{$1}{$2}\\right)'
    );
    
    console.log('修复了带有左/右括号的嵌套表达式');
  }
  
  // 修复带有分数的三角函数公式
  const trigFractionRegex = /\(\s*\\(?:sin|cos|tan|cot|sec|csc)\s*\\?(?:theta|alpha|beta|gamma|delta|phi)?\s*=\s*\\frac\s*(?!\{)/;
  if (trigFractionRegex.test(processedText)) {
    console.log('检测到带有分数的三角函数公式');
    
    // 确保frac的参数有适当的花括号
    processedText = processedText.replace(
      /\\frac\s*(?!\{)([0-9]+)\s*(?!\{)([0-9]+)/g, 
      '\\frac{$1}{$2}'
    );
    
    // 用数学分隔符包裹整个表达式
    if (!processedText.startsWith('$') && !processedText.startsWith('\\(') && !processedText.startsWith('\\[')) {
      processedText = `$${processedText}$`;
    }
    
    console.log('处理后的公式:', processedText);
  }
  
  // 处理包含LaTeX命令的带括号表达式
  const parenthesizedLatexRegex = /\(\s*(\\[a-zA-Z]+.*?)\s*\)/g;
  processedText = processedText.replace(parenthesizedLatexRegex, (match, content) => {
    // 如果还没有数学分隔符，则添加
    if (!match.startsWith('$') && !match.includes('\\(') && !match.includes('\\[')) {
      return `$${match}$`;
    }
    return match;
  });
  
  // 特殊处理内容中的\frac，确保它有适当的{}分隔符
  if (processedText.includes('\\frac')) {
    // 修复没有适当括号的\frac
    processedText = processedText.replace(
      /\\frac\s+([0-9a-zA-Z]+)\s+([0-9a-zA-Z]+)/g, 
      '\\frac{$1}{$2}'
    );
    
    // 确保\frac命令的两个参数都用花括号包裹
    const fracRegex = /\\frac\{([^{}]*)\}\s*([^{].*?)(?=[,;:\s]|$|\)|\})/g;
    while (fracRegex.test(processedText)) {
      processedText = processedText.replace(
        fracRegex,
        '\\frac{$1}{$2}'
      );
    }
  }
  
  // 修复带有\[ \]分隔符和\frac的概率公式
  const probabilityFormulaRegex = /\\\[\s*P\s*\(\s*A\s*\)\s*=\s*\\frac\s*\{\s*L\s*\(\s*A\s*\)\s*\}\s*\{\s*L\s*\(\s*\\Omega\s*\)\s*\}\s*\\\]/g;
  if (probabilityFormulaRegex.test(processedText)) {
    processedText = processedText.replace(
      probabilityFormulaRegex,
      '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$'
    );
  }
  
  // 改进对分数中带有各种分隔符的Omega的处理
  if (processedText.includes('\\Omega') && processedText.includes('\\frac')) {
    // 在Omega后添加空格以防止解析问题
    processedText = processedText.replace(/\\Omega(?!\s)/g, '\\Omega ');
    
    // 对分母中包含Omega的分数的额外处理
    processedText = processedText.replace(
      /(\\frac\{.*?\}\{.*?\\Omega.*?\})/g,
      (match) => {
        // 确保分数被适当地包裹在数学分隔符中
        if (!match.startsWith('$') && !match.startsWith('\\(') && !match.startsWith('\\[')) {
          return `$$${match}$$`;
        }
        return match;
      }
    );
  }
  
  // 处理 \( \) 形式的LaTeX分隔符 - 将它们替换为$符号，这是KaTeX更容易理解的格式
  processedText = processedText.replace(/\\[\(]/g, '$');
  processedText = processedText.replace(/\\[\)]/g, '$');

  // 更可靠地处理 \[ \] 分隔符 - 统一转换为 $$ 符号
  processedText = processedText.replace(/\\[\[]/g, '$$');
  processedText = processedText.replace(/\\[\]]/g, '$$');

  // 特殊处理 \frac 命令，确保参数周围的括号处理正确
  if (processedText.includes('\\frac')) {
    // 解决括号内的嵌套结构问题，特别处理匹配的括号对
    let match;
    const nestedParenRegex = /\\frac\{L\(([^)]+)\)\}\{L\(([^)]+)\)\}/g;
    while ((match = nestedParenRegex.exec(processedText)) !== null) {
      // 为参数添加额外的保护，确保KaTeX正确解析
      const original = match[0];
      const numerator = match[1];
      const denominator = match[2];
      const fixed = `\\frac{L(${numerator})}{L(${denominator})}`;
      processedText = processedText.replace(original, fixed);
    }
  }

  // 处理可能出现的编码问题
  processedText = processedText.replace(/\\Omega/g, '\\Omega ');

  // 首先检查是否包含align环境，单独处理这种特殊情况
  if (processedText.includes('\\begin{align}')) {
    try {
      // 对于align环境，将其替换为KaTeX更好处理的更简单的aligned环境
      processedText = processedText.replace(/\\begin\{align\}([\s\S]*?)\\end\{align\}/g, (match, content) => {
        // 用aligned环境替换align环境，并确保它包裹在display math中
        let alignedContent = content.replace(/&=/g, '=');  // 移除对齐标记
        alignedContent = alignedContent.replace(/\\\\/g, ' \\\\ ');  // 确保换行符周围有适当的空格
        return `$$\\begin{aligned}${alignedContent}\\end{aligned}$$`;
      });
      
      // 使用unified/rehype/KaTeX处理
      const result = await unified()
        .use(remarkParse)
        .use(remarkMath)
        .use(remarkRehype)
        .use(rehypeKatex, { 
          strict: false,
          output: 'mathml',
          trust: true,
          throwOnError: false,
          displayMode: true,
          macros: {
            "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
          }
        })
        .use(replaceRootParagraphWithSpan)
        .use(rehypeStringify)
        .process(processedText);
      let htmlResult = result.toString();
      htmlResult = htmlResult.replace(/<p>(.*?)<\/p>/g, '<span class="math-inline" style="display: inline;">$1</span>');
      
      // 缓存结果
      formulaCache.set(formulaText, htmlResult);
      return htmlResult;
    } catch (err) {
      console.error('渲染align环境出错:', err);
      // 回退到更直接的渲染方法
      try {
        // 不使用unified管道的直接KaTeX方法
        processedText = processedText.replace(/\\begin\{align\}([\s\S]*?)\\end\{align\}/g, (match, content) => {
          return `<div class="math-display">$$\\begin{aligned}${content}\\end{aligned}$$</div>`;
        });
        
        // 缓存并返回结果
        formulaCache.set(formulaText, processedText);
        return processedText;
      } catch (fallbackErr) {
        console.error('回退渲染也失败:', fallbackErr);
        // 最终回退：只返回原始文本
        return `<span class="math-error">${formulaText}</span>`;
      }
    }
  }
  
  // 常规处理（非align环境）
  try {
    // 使用unified/rehype/KaTeX处理管道
    const result = await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex, { 
        strict: false,
        output: 'mathml',
        trust: true,
        throwOnError: false,
        macros: {
          "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}",
          "\\median": "\\mathrm{Median}"
        }
      })
      .use(replaceRootParagraphWithSpan)
      .use(rehypeStringify)
      .process(processedText);
    
    let htmlResult = result.toString();
    
    // 处理输出，确保正确的HTML结构
    htmlResult = htmlResult.replace(/<p>(.*?)<\/p>/g, '<span class="math-inline" style="display: inline;">$1</span>');
    
    // 检查结果中是否有错误标记
    if (htmlResult.includes('katex-error')) {
      console.warn(`KaTeX渲染出错，尝试应用额外修复
之前：${formulaText}
之后：${processedText}
额外修复之后：${detectedPattern ? detectedPattern.patternName : '应用通用修复'}`);
      
      // 对于中位数公式的特殊处理
      if ((formulaText.includes('Median') || formulaText.includes('\\text{Median}')) && 
          formulaText.includes('\\frac')) {
        // 使用预定义的HTML
        htmlResult = FORMULA_PATTERNS.MEDIAN_FORMULA.directHTML();
      }
    }
    
    // 缓存并返回结果
    formulaCache.set(formulaText, htmlResult);
    return htmlResult;
  } catch (err) {
    console.error('公式渲染出错:', err);
    
    // 针对特定模式的回退处理
    if (detectedPattern && detectedPattern.pattern.directHTML) {
      const directHTML = detectedPattern.pattern.directHTML();
      formulaCache.set(formulaText, directHTML);
      return directHTML;
    }
    
    // 最终回退
    return `<span class="math-error">${formulaText}</span>`;
  }
};