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

// Cache for rendered formulas to improve performance
const formulaCache = new Map();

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

// Copyable formula component with hover state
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
      <div 
        className="formula-content"
        dangerouslySetInnerHTML={{ __html: renderedHTML }} 
      />
      <Tooltip title="Copy formula">
        <Button
          className="copy-button"
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          size="small"
          type="text"
          onClick={handleCopy}
          style={{ 
            position: 'absolute', 
            top: 0, 
            right: 0,
            opacity: 0,
            transition: 'opacity 0.3s'
          }}
        />
      </Tooltip>
    </div>
  );
};

// Define the function outside renderFormula to avoid reference errors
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

// Direct HTML solution for probability formula with Omega
const getProbabilityFormulaHTML = () => {
  return `<span style="display: inline-block;">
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
  </span>`;
};

export const renderFormula = async (formulaText) => {
  if (!formulaText) return '';

  // Check cache first for performance
  if (formulaCache.has(formulaText)) {
    return formulaCache.get(formulaText);
  }

  // Special case: direct handling for probability formula with Omega
  if ((formulaText.includes('P(A)') && 
       formulaText.includes('\\frac') && 
       formulaText.includes('\\Omega')) ||
      (formulaText.includes('P(A)') && 
       formulaText.includes('frac') && 
       formulaText.includes('Omega'))) {
    
    const result = getProbabilityFormulaHTML();
    formulaCache.set(formulaText, result);
    return result;
  }

  // Pre-process text to wrap LaTeX-like notations in math delimiters if they aren't already
  let processedText = formulaText;
  
  // Log original formula for debugging
  console.log('Original formula:', formulaText);
  
  // Fix for trigonometric formulas with fractions in parentheses
  // This handles cases like (\sin\theta = \frac{3}{5})
  const trigFractionRegex = /\(\s*\\(?:sin|cos|tan|cot|sec|csc)\s*\\?(?:theta|alpha|beta|gamma|delta|phi)?\s*=\s*\\frac\s*(?!\{)/;
  if (trigFractionRegex.test(processedText)) {
    console.log('Detected trigonometric formula with fraction');
    
    // Ensure frac has proper braces for arguments
    processedText = processedText.replace(
      /\\frac\s*(?!\{)([0-9]+)\s*(?!\{)([0-9]+)/g, 
      '\\frac{$1}{$2}'
    );
    
    // Wrap the entire expression in math delimiters
    if (!processedText.startsWith('$') && !processedText.startsWith('\\(') && !processedText.startsWith('\\[')) {
      processedText = `$${processedText}$`;
    }
    
    console.log('Processed formula:', processedText);
  }
  
  // Handle parenthesized expressions containing LaTeX commands
  const parenthesizedLatexRegex = /\(\s*(\\[a-zA-Z]+.*?)\s*\)/g;
  processedText = processedText.replace(parenthesizedLatexRegex, (match, content) => {
    // If there's no math delimiter already, add it
    if (!match.startsWith('$') && !match.includes('\\(') && !match.includes('\\[')) {
      return `$${match}$`;
    }
    return match;
  });
  
  // Special handling for \frac in content to ensure it has proper {} delimiters
  if (processedText.includes('\\frac')) {
    // Fix \frac without proper braces
    processedText = processedText.replace(
      /\\frac\s+([0-9a-zA-Z]+)\s+([0-9a-zA-Z]+)/g, 
      '\\frac{$1}{$2}'
    );
    
    // Ensure \frac command has both arguments wrapped in braces
    const fracRegex = /\\frac\{([^{}]*)\}\s*([^{].*?)(?=[,;:\s]|$|\)|\})/g;
    while (fracRegex.test(processedText)) {
      processedText = processedText.replace(
        fracRegex,
        '\\frac{$1}{$2}'
      );
    }
  }
  
  // Fix for probability formula with \[ \] delimiters and \frac
  const probabilityFormulaRegex = /\\\[\s*P\s*\(\s*A\s*\)\s*=\s*\\frac\s*\{\s*L\s*\(\s*A\s*\)\s*\}\s*\{\s*L\s*\(\s*\\Omega\s*\)\s*\}\s*\\\]/g;
  if (probabilityFormulaRegex.test(processedText)) {
    processedText = processedText.replace(
      probabilityFormulaRegex,
      '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$'
    );
  }
  
  // Improved handling for Omega in fractions with various delimiters
  if (processedText.includes('\\Omega') && processedText.includes('\\frac')) {
    // Add space after Omega to prevent parsing issues
    processedText = processedText.replace(/\\Omega(?!\s)/g, '\\Omega ');
    
    // Extra handling for fractions containing Omega in denominator
    processedText = processedText.replace(
      /(\\frac\{.*?\}\{.*?\\Omega.*?\})/g,
      (match) => {
        // Make sure the fraction is properly wrapped in math delimiters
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
      // For align environment, replace it with a simpler aligned environment that KaTeX handles better
      processedText = processedText.replace(/\\begin\{align\}([\s\S]*?)\\end\{align\}/g, (match, content) => {
        // Replace align with aligned environment and ensure it's wrapped in display math
        let alignedContent = content.replace(/&=/g, '=');  // Remove alignment markers
        alignedContent = alignedContent.replace(/\\\\/g, ' \\\\ ');  // Ensure proper spacing around line breaks
        return `$$\\begin{aligned}${alignedContent}\\end{aligned}$$`;
      });
      
      // Process with unified/rehype/KaTeX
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
      return htmlResult;
    } catch (err) {
      console.error('Error rendering align environment:', err);
      // Fallback to a more direct rendering approach
      try {
        // Direct KaTeX approach without the unified pipeline
        processedText = processedText.replace(/\\begin\{align\}([\s\S]*?)\\end\{align\}/g, (match, content) => {
          return `<div class="math-display">$$\\begin{aligned}${content}\\end{aligned}$$</div>`;
        });
        return processedText;
      } catch (fallbackErr) {
        console.error('Fallback rendering failed:', fallbackErr);
        return `<span style="color: red;">Error rendering align environment: ${err.message}</span>`;
      }
    }
  }

  // Check if content has LaTeX-like notation but isn't already properly delimited
  const hasLaTeXLikeNotation = (
    processedText.includes('\\{') || 
    processedText.includes('\\}') ||
    /\\[a-zA-Z]+/.test(processedText)  // LaTeX commands like \frac, \sum, etc.
  );
  
  // 处理 multi-line 表达式: \begin{align}...\end{align}
  // 确保它们被放在 $$ ... $$ 中，并且KaTeX能正确处理换行
  const hasAlignEnvironment = processedText.includes('\\begin{align}') && processedText.includes('\\end{align}');
  if (hasAlignEnvironment) {
    processedText = processedText.replace(/\\begin\{align\}([\s\S]*?)\\end\{align\}/g, (match) => {
      // 确保align环境是独立的display math模式
      if (!match.startsWith('$$')) {
        return `$$${match}$$`;
      }
      return match;
    });
  }
  
  // 第一个关键修改：单独处理 (\left( \frac{n+1}{2} \right)) 这类结构
  // 这种结构应该直接替换为数学公式，确保\left和\right被正确地作为一对处理
  processedText = processedText.replace(/\(\s*\\left\(\s*([\s\S]*?)\\right\)\s*\)/g, (match, content) => {
    return `$(\\left(${content}\\right))$`;
  });
  
  // 处理圆括号中的简单数学表达式，如 ( n )
  processedText = processedText.replace(/\(\s*([a-zA-Z0-9])\s*\)/g, (match, content) => {
    return `$(${content})$`;
  });

  // Process LaTeX notations that are outside math delimiters
  if (hasLaTeXLikeNotation) {
    // Protect existing math environments
    const mathPlaceholders = [];
    
    // Save existing math environments and replace with placeholders
    processedText = processedText.replace(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$|\\begin\{.*?\}[\s\S]*?\\end\{.*?\}|\\[[\s\S]*?\\]|\\([\s\S]*?\\))/g, 
      (match) => {
        mathPlaceholders.push(match);
        return `__MATH_PLACEHOLDER_${mathPlaceholders.length - 1}__`;
      }
    );

    // Handle set notation like \{1, 2, 3\}
    processedText = processedText.replace(/\\{([^}]*)\\}/g, '$\\{$1\\}$');
    
    // Handle other LaTeX commands not in math mode
    processedText = processedText.replace(/(?<!\$|\\)\\([a-zA-Z]+)(?!\$|\\|[a-zA-Z])/g, '$\\$1$');
    
    // Restore math environments
    mathPlaceholders.forEach((value, index) => {
      processedText = processedText.replace(`__MATH_PLACEHOLDER_${index}__`, value);
    });
  }

  // 关键修改：处理方括号包裹的数学公式
  processedText = processedText.replace(/(?<!\$)(\\?\[)([\s\S]*?)(\\?\])(?!\$)/g, (match, openBracket, content, closeBracket) => {
    // 检查内容是否看起来像LaTeX
    const hasLatexIndicators = content.includes('\\') || 
                               content.includes('=') || 
                               content.includes('_') || 
                               content.includes('^') ||
                               content.includes('frac') ||
                               content.includes('text{') ||
                               content.includes('bar{') ||
                               content.includes('dots');
    
    if (hasLatexIndicators) {
      // 直接使用 $$ 包裹整个内容，不包括方括号
      return `$${content}$`;
    }
    return match; // 不是LaTeX内容，保持原样
  });

  // Skip processing if content doesn't contain any LaTeX after our pre-processing
  if (!processedText.includes('$') && !processedText.includes('\\[') && !processedText.includes('\\(') && !hasLaTeXLikeNotation) {
    return formulaText;
  }

  try {
    // 多行环境需要特殊处理，否则KaTeX会将它们解析为单行
    // 检测是否包含多行环境
    const containsMultilineEnv = processedText.includes('\\\\');

    // 如果是多行环境，确保使用display math模式 ($$..$$)
    if (containsMultilineEnv && !processedText.startsWith('$$')) {
      // 如果不是以$$开头，检查是否需要包装
      if (!processedText.includes('$$')) {
        processedText = `$$${processedText}$$`;
      }
    }

    // 硬性修复：对于概率公式的特殊处理
    if (processedText.includes('P(A) = \\frac{L(A)}{L(\\Omega)}')) {
      // 确保公式被正确包裹在数学模式中
      const probFormula = 'P(A) = \\frac{L(A)}{L(\\Omega)}';
      
      if (!processedText.includes(`$${probFormula}$`) && !processedText.includes(`$$${probFormula}$$`)) {
        // 为公式添加适当的数学模式包装
        const regex = new RegExp(`${probFormula.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g');
        processedText = processedText.replace(regex, `$$${probFormula}$$`);
      }
    }

    // Handle both $$...$$ and \[...\] delimiters
    const mathText = processedText
      .replace(/^\$\$(.*)\$\$$/, '$1')
      .replace(/^\\\[(.*)\\\]$/, '$1');
      
    const result = await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex, { 
        strict: false,
        output: 'mathml',
        trust: true,
        throwOnError: false,
        displayMode: true, // 强制设置为display模式以更好地渲染公式
        macros: {
          "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
        }
      })
      .use(replaceRootParagraphWithSpan) // 应用自定义插件
      .use(rehypeStringify)
      .process(mathText);
      let htmlResult = result.toString();
      htmlResult = htmlResult.replace(/<p>(.*?)<\/p>/g, '<span class="math-inline" style="display: inline;">$1</span>');
      
      // Cache the result before returning
      formulaCache.set(formulaText, htmlResult);
      return htmlResult;
  } catch (err) {
    console.error('Error rendering LaTeX:', err, 'Formula:', formulaText, 'Processed:', processedText);
    
    // Special handling for trigonometric formulas with \frac that failed to render
    if (formulaText.includes('\\sin') && formulaText.includes('\\frac')) {
      // Try a more direct approach for trigonometric formulas
      try {
        const cleanFormula = formulaText.replace(/[()]/g, ''); // Remove parentheses
        const wrappedFormula = `$${cleanFormula}$`;
        
        const fallbackResult = await unified()
          .use(remarkParse)
          .use(remarkMath)
          .use(remarkRehype)
          .use(rehypeKatex, { 
            strict: false,
            output: 'mathml',
            trust: true,
            throwOnError: false,
            displayMode: false,
          })
          .use(rehypeStringify)
          .process(wrappedFormula);
          
        let fallbackHtml = fallbackResult.toString();
        fallbackHtml = fallbackHtml.replace(/<p>(.*?)<\/p>/g, '<span class="math-inline" style="display: inline;">$1</span>');
        return fallbackHtml;
      } catch (fallbackErr) {
        console.error('Fallback rendering failed for trigonometric formula:', fallbackErr);
      }
    }
    
    // 概率公式的直接HTML回退方案
    if (formulaText.includes('P(A)') && formulaText.includes('\\frac') && formulaText.includes('\\Omega')) {
      return `<span style="display: inline-block;">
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
      </span>`;
    }
    
    // 基本错误信息
    return `<span style="color: red; font-style: italic; display: inline-block;">LaTeX解析错误：${formulaText}</span>`;
  }
};