/**
 * 用于客户端安全解析知识点examples的工具函数
 * Client-side utility for safely parsing knowledge point examples
 */
import { message } from 'antd';

/**
 * 安全解析来自服务器的examples JSON字符串
 * @param {string|Array} examplesData - 服务器返回的examples数据
 * @param {number} [id] - 知识点ID，用于调试
 * @returns {Array} 解析后的examples数组
 */
export function parseExamples(examplesData, id = 0) {
  // 如果examples不是字符串或已经是数组，直接返回
  if (!examplesData) return [];
  if (Array.isArray(examplesData)) return examplesData;
  if (typeof examplesData !== 'string') return [];

  // 如果以"以下是"开头，这不是有效的JSON
  if (examplesData.startsWith('以下是')) {
    console.warn(`ID: ${id} 的examples不是有效的JSON格式，而是纯文本`);
    return [];
  }
  
  try {
    // 修复常见的LaTeX转义问题
    let fixedJsonStr = examplesData;
    
    // 1. 修复 \sqrt{\1 这样的错误格式
    fixedJsonStr = fixedJsonStr.replace(/\\sqrt{\\(\d)/g, '\\\\sqrt{$1');
    
    // 2. 修复 \left(\frac 中错误的转义
    fixedJsonStr = fixedJsonStr.replace(/\\left\(/g, '\\\\left(');
    
    // 3. 修复 \right) 中错误的转义
    fixedJsonStr = fixedJsonStr.replace(/\\right\)/g, '\\\\right)');
    
    // 4. 修复 \} 错误的花括号转义
    fixedJsonStr = fixedJsonStr.replace(/\\}/g, '}');
    
    // 5. 修复 \{ 错误的花括号转义
    fixedJsonStr = fixedJsonStr.replace(/\\{/g, '{');
    
    // 6. 修复 \1, \2 等错误的数字转义
    fixedJsonStr = fixedJsonStr.replace(/\\(\d)/g, '$1');
    
    // 7. 修复 \\ 后跟非法转义字符的情况
    fixedJsonStr = fixedJsonStr.replace(/\\\\([^\\nrt"'/bfv])/g, '\\\\\\\\$1');
    
    // 8. 修复普通斜杠后跟非特殊字符的情况
    fixedJsonStr = fixedJsonStr.replace(/\\([^\\/"'bfnrtv0-9])/g, '\\\\$1');
    
    // 9. 处理LaTeX命令
    const latexCommands = ['begin', 'end', 'text', 'frac', 'cdot', 'sqrt', 'sin', 'cos', 'tan', 'log', 'ln'];
    latexCommands.forEach(cmd => {
      const pattern = new RegExp(`\\\\${cmd}(?![a-zA-Z])`, 'g');
      fixedJsonStr = fixedJsonStr.replace(pattern, `\\\\${cmd}`);
    });

    return JSON.parse(fixedJsonStr);
  } catch (e) {
    console.error(`解析examples失败，ID: ${id}`, e);
    message.error(`解析示例数据出错，ID: ${id}`);
    return [];
  }
}

/**
 * 处理知识点数据中的examples字段
 * @param {Object} knowledgePoint - 知识点数据
 * @returns {Object} 处理后的知识点数据
 */
export function processKnowledgePoint(knowledgePoint) {
  if (!knowledgePoint) return knowledgePoint;
  
  const processed = { ...knowledgePoint };
  
  // 如果examples字段需要解析（由服务器端标记）
  if (processed._examplesNeedsParsing && processed.examples) {
    processed.examples = parseExamples(processed.examples, processed.id);
    delete processed._examplesNeedsParsing;
  }
  
  return processed;
}

/**
 * 处理知识点列表中的examples字段
 * @param {Array} knowledgePoints - 知识点列表
 * @returns {Array} 处理后的知识点列表
 */
export function processKnowledgePoints(knowledgePoints) {
  if (!knowledgePoints || !Array.isArray(knowledgePoints)) return knowledgePoints;
  return knowledgePoints.map(processKnowledgePoint);
}

export default {
  parseExamples,
  processKnowledgePoint,
  processKnowledgePoints
};