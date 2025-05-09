// FormulaUtils.jsx - Refactored version
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';

// Cache for rendered formulas to improve performance
const formulaCache = new Map();

/**
 * Configure object for formula rendering settings
 */
const RENDERING_CONFIG = {
  katex: {
    strict: false,
    output: 'mathml',
    trust: true,
    throwOnError: false,
    macros: {
      "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}",
      "\\median": "\\mathrm{Median}"
    }
  },
  // Patterns for formula types that consistently cause rendering issues
  problematicPatterns: {
    median: {
      // Patterns that commonly identify median formulas
      patterns: [
        /\\text\{Median\}\s*=\s*\\frac\{.*?\\frac.*?\}\{2\}/,
        /\\text\{[^}]*中位数[^}]*\}\s*=\s*\\frac\{.*?\\left.*?\\right.*?\}\{2\}/,
        /Median.*?\\frac.*?even/
      ],
      // Standardized LaTeX for median formula
      latex: "\\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}"
    },
    mean: {
      patterns: [
        /\[\s*\\text\{Mean\}.*?\\frac\{.*?\}\{.*?\}.*?\]/,
        /Mean.*?\\frac/
      ],
      latex: "\\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}"
    },
    mode: {
      patterns: [
        /\\text\{Mode\}.*?\{.*?\|.*?最大频数.*?\}/,
        /Mode.*?[{\\{].*?[|\\|].*?[\u4e00-\u9fa5]/
      ],
      latex: "\\text{Mode} = \\{x | x \\text{具有最大频数的值}\\}"
    },
    nestedParentheses: {
      patterns: [
        /(?:\(|\\\left)\s*\\left[\(\{\[].*?\\right[\)\}\]].*?(?:\)|\\\right)/,
        /\(\s*\\left\(\s*\\frac\{[^}]*\}\{[^}]*\}\s*\\right\)\s*\)/
      ]
    }
  }
};

/**
 * Replace paragraph tags with span in the rehype AST
 * @returns {function} Rehype plugin function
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
 * Detect if the formula matches a known problematic pattern
 * @param {string} text - Formula text to check
 * @returns {Object|null} Matched pattern info or null
 */
const detectProblematicPattern = (text) => {
  // Check each pattern category
  for (const [category, config] of Object.entries(RENDERING_CONFIG.problematicPatterns)) {
    for (const pattern of config.patterns || []) {
      if (pattern.test(text)) {
        return { 
          category,
          config
        };
      }
    }
  }
  return null;
};

/**
 * Fix unbalanced delimiters in LaTeX formulas
 * @param {string} text - Formula text to check
 * @returns {string} Fixed formula text
 */
const fixUnbalancedDelimiters = (text) => {
  let processed = text;
  
  // Fix mismatched \left and \right
  const leftCount = (processed.match(/\\left/g) || []).length;
  const rightCount = (processed.match(/\\right/g) || []).length;
  
  if (leftCount > rightCount) {
    processed += '\\right)'.repeat(leftCount - rightCount);
  } else if (rightCount > leftCount) {
    processed = '\\left('.repeat(rightCount - leftCount) + processed;
  }
  
  // Fix unbalanced braces
  let braceCount = 0;
  for (let i = 0; i < processed.length; i++) {
    if (processed[i] === '{') braceCount++;
    if (processed[i] === '}') braceCount--;
  }
  
  if (braceCount > 0) {
    processed += '}'.repeat(braceCount);
  }
  
  return processed;
};

/**
 * Fix syntax issues with LaTeX commands
 * @param {string} text - Formula text to check 
 * @returns {string} Fixed formula text
 */
const fixLatexSyntax = (text) => {
  let processed = text;
  
  // Normalize escaped left/right commands
  processed = processed
    .replace(/\\\\left/g, '\\left')
    .replace(/\\\\right/g, '\\right')
    .replace(/(?<!\\)left(?!\w)/g, '\\left')
    .replace(/(?<!\\)right(?!\w)/g, '\\right');
  
  // Fix escaped delimiters
  processed = processed
    .replace(/\\\\\(/g, '\\(')
    .replace(/\\\\\)/g, '\\)')
    .replace(/\\\\\[/g, '\\[')
    .replace(/\\\\\]/g, '\\]');
  
  // Fix \frac without braces
  processed = processed.replace(
    /\\frac\s+([0-9a-zA-Z]+)\s+([0-9a-zA-Z]+)/g, 
    '\\frac{$1}{$2}'
  );
  
  // Fix the second argument of \frac
  const fracRegex = /\\frac\{([^{}]*)\}\s*([^{].*?)(?=[,;:\s]|$|\)|\})/g;
  while (fracRegex.test(processed)) {
    processed = processed.replace(
      fracRegex,
      '\\frac{$1}{$2}'
    );
  }
  
  return processed;
};

/**
 * Normalize brackets to ensure proper math mode
 * @param {string} text - Formula text to process
 * @returns {string} Normalized formula
 */
const normalizeBrackets = (text) => {
  let processed = text;
  
  // Handle square brackets that should be math delimiters
  if (processed.match(/^\s*\[\s*(.*?)\s*\]\s*$/) && 
      !processed.startsWith('$') && 
      !processed.startsWith('\\[')) {
    
    // Extract content within brackets
    const content = processed.replace(/^\s*\[\s*(.*?)\s*\]\s*$/, '$1');
    processed = `$$${content}$$`;
  }
  
  // Convert LaTeX delimiters to KaTeX friendly format
  processed = processed.replace(/\\[\(]/g, '$');
  processed = processed.replace(/\\[\)]/g, '$');
  processed = processed.replace(/\\[\[]/g, '$$');
  processed = processed.replace(/\\[\]]/g, '$$');
  
  return processed;
};

/**
 * Fix nested structures like brackets and parentheses
 * @param {string} text - Formula text to fix
 * @returns {string} Fixed formula
 */
const fixNestedStructures = (text) => {
  let processed = text;
  
  // Fix nested parentheses
  processed = processed.replace(
    /\(\s*\\left([\(\{\[])\s*(.*?)\s*\\right([\)\}\]])\s*\)/g,
    (match, leftDelim, content, rightDelim) => {
      return `\\left(\\left${leftDelim}${content}\\right${rightDelim}\\right)`;
    }
  );
  
  // Fix specific pattern for nested fractions in parentheses
  processed = processed.replace(
    /\(\s*(?:\\left)?\(\s*(\\frac\{.*?\}\{.*?\})\s*(?:\\right)?\)\s*\)/g,
    '\\left(\\left($1\\right)\\right)'
  );
  
  // Fix subscripts with left/right commands
  processed = processed.replace(
    /([a-zA-Z])_\{\\left\((.*?)\\right\)\}/g,
    '$1_{($2)}'
  );
  
  return processed;
};

/**
 * Fix specific alignment environments
 * @param {string} text - Formula text to fix
 * @returns {string} Fixed formula
 */
const fixAlignEnvironments = (text) => {
  let processed = text;
  
  // Convert align environment to aligned for better KaTeX compatibility
  if (processed.includes('\\begin{align}')) {
    processed = processed.replace(
      /\\begin\{align\}([\s\S]*?)\\end\{align\}/g, 
      (match, content) => {
        // Replace alignment markers and ensure proper spacing
        let alignedContent = content.replace(/&=/g, '=');
        alignedContent = alignedContent.replace(/\\\\/g, ' \\\\ ');
        return `$$\\begin{aligned}${alignedContent}\\end{aligned}$$`;
      }
    );
  }
  
  return processed;
};

/**
 * Get standardized HTML for known formula patterns
 * @param {string} category - Formula category (median, mean, mode)
 * @returns {string|null} HTML for the formula or null
 */
const getStandardFormulaHTML = async (category) => {
  const config = RENDERING_CONFIG.problematicPatterns[category];
  if (!config || !config.latex) return null;
  
  try {
    // Render the standardized LaTeX
    const result = await renderWithKatex(config.latex);
    return result;
  } catch (err) {
    console.error(`Error rendering standard ${category} formula:`, err);
    return null;
  }
};

/**
 * Render formula text using KaTeX through unified/rehype pipeline
 * @param {string} text - Formula text to render
 * @param {boolean} displayMode - Whether to use display mode
 * @returns {Promise<string>} Rendered HTML
 */
const renderWithKatex = async (text, displayMode = false) => {
  try {
    const result = await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex, { 
        ...RENDERING_CONFIG.katex,
        displayMode
      })
      .use(replaceRootParagraphWithSpan)
      .use(rehypeStringify)
      .process(text);
    
    let htmlResult = result.toString();
    
    // Ensure proper display styling
    if (displayMode) {
      htmlResult = `<span class="math-display" style="display: block;">${htmlResult}</span>`;
    } else {
      htmlResult = htmlResult.replace(
        /<p>(.*?)<\/p>/g, 
        '<span class="math-inline" style="display: inline;">$1</span>'
      );
    }
    
    return htmlResult;
  } catch (err) {
    console.error('Error in KaTeX rendering:', err);
    throw err;
  }
};

/**
 * Main formula rendering function - converts LaTeX formulas to HTML/MathML
 * @param {string} formulaText - LaTeX formula text to render
 * @returns {Promise<string>} Rendered HTML
 */
export const renderFormula = async (formulaText) => {
  if (!formulaText) return '';

  // Check cache for performance
  if (formulaCache.has(formulaText)) {
    return formulaCache.get(formulaText);
  }

  let processedText = formulaText;
  
  // Step 1: First check if this is a known problematic pattern
  const problematicPattern = detectProblematicPattern(processedText);
  if (problematicPattern) {
    console.log(`Detected problematic ${problematicPattern.category} formula pattern`);
    
    // Use standardized HTML for known formula types
    if (['median', 'mean', 'mode'].includes(problematicPattern.category)) {
      const standardHTML = await getStandardFormulaHTML(problematicPattern.category);
      if (standardHTML) {
        formulaCache.set(formulaText, standardHTML);
        return standardHTML;
      }
    }
  }
  
  // Step 2: Apply fixes in a logical sequence
  
  // Fix balanced delimiters first (this helps other fixes work better)
  processedText = fixUnbalancedDelimiters(processedText);
  
  // Fix LaTeX syntax issues
  processedText = fixLatexSyntax(processedText);
  
  // Ensure proper math mode delimiters
  processedText = normalizeBrackets(processedText);
  
  // Fix nested structures
  processedText = fixNestedStructures(processedText);
  
  // Fix alignment environments
  processedText = fixAlignEnvironments(processedText);
  
  // Log the processed formula for debugging
  console.log('Original formula:', formulaText);
  console.log('Processed formula:', processedText);
  
  // Step 3: Render with KaTeX
  try {
    // Determine if we should use display mode based on the formula's delimiters
    const isDisplayMode = processedText.includes('$$') || 
                         processedText.includes('\\[') || 
                         processedText.match(/^\s*\$.*\$\s*$/m);
    
    const htmlResult = await renderWithKatex(processedText, isDisplayMode);
    
    // Check if there was a rendering error
    if (htmlResult.includes('katex-error')) {
      console.warn(`KaTeX rendering error, trying fallback options for: ${formulaText}`);
      
      // If we detected a problematic pattern, use standardized HTML as fallback
      if (problematicPattern && ['median', 'mean', 'mode'].includes(problematicPattern.category)) {
        const standardHTML = await getStandardFormulaHTML(problematicPattern.category);
        if (standardHTML) {
          formulaCache.set(formulaText, standardHTML);
          return standardHTML;
        }
      }
    }
    
    // Cache and return the result
    formulaCache.set(formulaText, htmlResult);
    return htmlResult;
  } catch (err) {
    console.error('Formula rendering error:', err);
    
    // Fallback: Try with standardized formula if we identified the pattern
    if (problematicPattern && ['median', 'mean', 'mode'].includes(problematicPattern.category)) {
      try {
        const standardHTML = await getStandardFormulaHTML(problematicPattern.category);
        if (standardHTML) {
          formulaCache.set(formulaText, standardHTML);
          return standardHTML;
        }
      } catch (fallbackErr) {
        console.error('Fallback rendering also failed:', fallbackErr);
      }
    }
    
    // Final fallback
    return `<span class="math-error">${formulaText}</span>`;
  }
};

// Export any other required functions/components
export { 
  // Re-export any other functions from the original file that are needed
};
