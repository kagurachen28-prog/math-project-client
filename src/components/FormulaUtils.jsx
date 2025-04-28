import React from 'react';
import { CalculatorOutlined } from '@ant-design/icons';
import { theme } from 'antd';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';

const { useToken } = theme;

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

// Define the function outside renderFormula to avoid reference errors
const replaceRootParagraphWithSpan = () => {
  return (tree) => {
    visit(tree, 'root', (rootNode) => {
      if (rootNode.children?.[0]?.type === 'element' && rootNode.children[0].tagName === 'p') {
        const pNode = rootNode.children[0];
        pNode.tagName = 'span'; // 修改标签名
        pNode.properties = { ...pNode.properties, style: 'display: inline-block;' }; // 可选：添加内联样式
      }
    });
  };
};

export const renderFormula = async (formulaText) => {
  if (!formulaText) return '';

  // Pre-process text to wrap LaTeX-like notations in math delimiters if they aren't already
  let processedText = formulaText;
  
  // 处理 \( \) 形式的LaTeX分隔符 - 将它们替换为$符号，这是KaTeX更容易理解的格式
  processedText = processedText.replace(/\\[\(]/g, '$');
  processedText = processedText.replace(/\\[\)]/g, '$');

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
      return result.toString();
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
        displayMode: containsMultilineEnv,
        macros: {
          "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
        }
      })
      .use(replaceRootParagraphWithSpan) // 应用自定义插件
      .use(rehypeStringify)
      .process(mathText);
    return result.toString();
  } catch (err) {
    console.error('Error rendering LaTeX:', err);
    return formulaText;
  }
};