/**
 * Comprehensive mocks for unified ecosystem
 * Handles all remark/rehype/unified packages
 */

// Mock AST node
const createMockNode = (type, value, children = []) => ({
  type,
  value,
  children,
  position: {
    start: { line: 1, column: 1 },
    end: { line: 1, column: 1 }
  }
});

// Mock processor that mimics unified's API
class MockProcessor {
  constructor() {
    this.plugins = [];
    this.frozen = false;
  }

  use(plugin, options) {
    if (this.frozen) {
      return new MockProcessor().use(plugin, options);
    }
    this.plugins.push({ plugin, options });
    return this;
  }

  parse(content) {
    // Simple markdown parsing mock
    const lines = content.split('\n');
    const children = lines.map(line => {
      if (line.includes('$')) {
        // Math content
        const mathMatch = line.match(/\$(.*?)\$/);
        if (mathMatch) {
          return createMockNode('math', mathMatch[1]);
        }
      }
      return createMockNode('text', line);
    });
    
    return createMockNode('root', null, children);
  }

  stringify(tree) {
    // Convert tree back to HTML
    const processNode = (node) => {
      switch (node.type) {
        case 'root':
          return node.children.map(processNode).join('');
        case 'paragraph':
          return `<p>${node.children.map(processNode).join('')}</p>`;
        case 'text':
          return node.value;
        case 'math':
          return `<span class="katex math-inline">${node.value}</span>`;
        case 'mathBlock':
          return `<div class="katex-display math-block">${node.value}</div>`;
        case 'element':
          const children = node.children ? node.children.map(processNode).join('') : '';
          const classAttr = node.properties?.className 
            ? ` class="${node.properties.className.join(' ')}"` 
            : '';
          return `<${node.tagName}${classAttr}>${children}</${node.tagName}>`;
        default:
          return node.value || '';
      }
    };
    
    return processNode(tree);
  }

  run(tree) {
    // Apply transformations from plugins
    let processedTree = { ...tree };
    
    // Simulate plugin transformations
    this.plugins.forEach(({ plugin }) => {
      if (plugin.name === 'remarkMath') {
        // Transform math nodes
        processedTree = this.transformMath(processedTree);
      } else if (plugin.name === 'remarkRehype') {
        // Convert to HTML-like tree
        processedTree = this.toHtmlTree(processedTree);
      } else if (plugin.name === 'rehypeKatex') {
        // Add KaTeX classes
        processedTree = this.addKatexClasses(processedTree);
      }
    });
    
    return processedTree;
  }

  async process(content) {
    // Handle simple inline math formulas
    if (/^\$[^$]+\$$/.test(content.trim())) {
      const mathContent = content.trim().slice(1, -1);
      const result = `<span class="katex math-inline"><math xmlns="http://www.w3.org/1998/Math/MathML">${mathContent}</math></span>`;
      return {
        value: result,
        toString: () => result,
        data: {},
        messages: [],
        history: [],
        cwd: process.cwd()
      };
    }
    
    const tree = this.parse(content);
    const processedTree = this.run(tree);
    const result = this.stringify(processedTree);
    
    return {
      value: result,
      toString: () => result,
      data: {},
      messages: [],
      history: [],
      cwd: process.cwd()
    };
  }

  processSync(content) {
    const tree = this.parse(content);
    const processedTree = this.run(tree);
    const result = this.stringify(processedTree);
    
    return {
      value: result,
      toString: () => result,
      data: {},
      messages: [],
      history: [],
      cwd: process.cwd()
    };
  }

  // Helper methods for transformations
  transformMath(tree) {
    const transform = (node) => {
      if (node.type === 'text' && node.value.includes('$')) {
        // Extract math expressions
        const parts = node.value.split(/\$([^$]+)\$/g);
        const children = [];
        
        parts.forEach((part, i) => {
          if (i % 2 === 0) {
            if (part) children.push(createMockNode('text', part));
          } else {
            children.push(createMockNode('math', part));
          }
        });
        
        return createMockNode('paragraph', null, children);
      }
      
      if (node.children) {
        return {
          ...node,
          children: node.children.map(transform)
        };
      }
      
      return node;
    };
    
    return transform(tree);
  }

  toHtmlTree(tree) {
    const transform = (node) => {
      switch (node.type) {
        case 'root':
          return {
            type: 'element',
            tagName: 'div',
            children: node.children ? node.children.map(transform) : []
          };
        case 'paragraph':
          return {
            type: 'element',
            tagName: 'p',
            children: node.children ? node.children.map(transform) : []
          };
        case 'text':
          return node;
        case 'math':
          return {
            type: 'element',
            tagName: 'span',
            properties: { className: ['math', 'math-inline'] },
            children: [{ type: 'text', value: node.value }]
          };
        default:
          return node;
      }
    };
    
    return transform(tree);
  }

  addKatexClasses(tree) {
    const transform = (node) => {
      if (node.properties?.className?.includes('math')) {
        return {
          ...node,
          properties: {
            ...node.properties,
            className: [...(node.properties.className || []), 'katex']
          }
        };
      }
      
      if (node.children) {
        return {
          ...node,
          children: node.children.map(transform)
        };
      }
      
      return node;
    };
    
    return transform(tree);
  }

  freeze() {
    this.frozen = true;
    return this;
  }
}

// Export mocked packages
export const unified = () => new MockProcessor();

// Export unified as both named and default export
module.exports = unified;
module.exports.unified = unified;

// Export plugins as default exports for their respective modules
const remarkParsePlugin = {
  name: 'remarkParse',
  parse: (content) => new MockProcessor().parse(content)
};

const remarkMathPlugin = {
  name: 'remarkMath',
  settings: {}
};

const remarkRehypePlugin = {
  name: 'remarkRehype',
  settings: {}
};

const rehypeKatexPlugin = {
  name: 'rehypeKatex',
  settings: {}
};

const rehypeStringifyPlugin = {
  name: 'rehypeStringify',
  stringify: (tree) => new MockProcessor().stringify(tree)
};

// Export for remark-parse
if (module.exports.remarkParse === undefined) {
  module.exports = remarkParsePlugin;
}

// Export for remark-math
if (module.exports.remarkMath === undefined) {
  module.exports = remarkMathPlugin;
}

// Export for remark-rehype
if (module.exports.remarkRehype === undefined) {
  module.exports = remarkRehypePlugin;
}

// Export for rehype-katex
if (module.exports.rehypeKatex === undefined) {
  module.exports = rehypeKatexPlugin;
}

// Export for rehype-stringify
if (module.exports.rehypeStringify === undefined) {
  module.exports = rehypeStringifyPlugin;
}

// Export visit function
export const visit = (tree, test, visitor) => {
  if (typeof test === 'function') {
    visitor = test;
    test = null;
  }
  
  const visitNode = (node, index, parent) => {
    if (!test || test === node.type || (typeof test === 'function' && test(node))) {
      visitor(node, index, parent);
    }
    
    if (node.children) {
      node.children.forEach((child, i) => visitNode(child, i, node));
    }
  };
  
  visitNode(tree, null, null);
};

// Export for unist-util-visit
if (module.exports.visit === undefined) {
  module.exports = { visit };
  module.exports.visit = visit;
}

// Constants used by unist-util-visit
export const CONTINUE = true;
export const SKIP = 'skip';
export const EXIT = false;