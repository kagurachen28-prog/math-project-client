/**
 * API 响应验证工具
 * 用于确保从服务器返回的数据符合预期的 JSON Schema
 */

import Ajv from 'ajv';
import addFormats from 'ajv-formats';

// 初始化 AJV 实例
const ajv = new Ajv({
  allErrors: true,  // 收集所有错误而不是在第一个错误时停止
  verbose: true,    // 提供详细错误信息
  strict: false     // 关闭严格模式，使验证更宽松
});

// 添加格式验证支持（如 date, uuid, email 等）
addFormats(ajv);

// 导入服务器端 Schema 定义（这些将从服务器获取或在构建时生成）
// 目前我们手动导入从服务器复制的 Schema
const schemas = {
  // 考试相关 Schema
  exam_official: {
    type: "object",
    required: ["id", "competition_id", "year", "paper_type"],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        description: "考试唯一标识"
      },
      competition_id: {
        type: "integer",
        minimum: 1,
        description: "关联的竞赛ID"
      },
      year: {
        type: "integer",
        minimum: 2000,
        maximum: 2100,
        description: "考试年份"
      },
      paper_type: {
        type: "string",
        enum: ["A", "B", "Final"],
        description: "试卷类型（A卷/B卷/决赛卷）"
      },
      duration_minutes: {
        type: "integer",
        minimum: 1,
        description: "考试时长（分钟）"
      },
      is_archived: {
        type: "boolean",
        default: false,
        description: "是否已归档"
      },
      metadata: {
        type: "object",
        properties: {
          author: {
            type: "string",
            description: "试卷创建者"
          },
          cutoff_score: {
            type: "number",
            description: "晋级分数线"
          },
          notes: {
            type: "string",
            description: "备注信息"
          }
        }
      }
    }
  },
  // 问题相关 Schema (简化版)
  problem: {
    type: "object",
    required: ["id", "content", "metadata"],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        description: "题目唯一标识"
      },
      content: {
        type: "object",
        required: ["core", "evaluation"],
        properties: {
          core: {
            type: "object",
            required: ["question_type", "stem"]
          },
          evaluation: {
            type: "object",
            required: ["ground_truth"]
          }
        }
      },
      metadata: {
        type: "object",
        required: ["provenance", "pedagogical"]
      },
      knowledge_tags: {
        type: "array",
        items: {
          type: "string"
        }
      }
    }
  },
  // 考试列表响应 Schema
  exam_list_response: {
    type: "object",
    required: ["exams", "pagination"],
    properties: {
      exams: {
        type: "array",
        items: {
          type: "object",
          required: ["id"]
        }
      },
      pagination: {
        type: "object",
        required: ["total", "page", "limit", "pages"],
        properties: {
          total: { type: "integer", minimum: 0 },
          page: { type: "integer", minimum: 1 },
          limit: { type: "integer", minimum: 1 },
          pages: { type: "integer", minimum: 0 }
        }
      }
    }
  }
};

// 编译所有 schemas
const validators = {};
Object.entries(schemas).forEach(([name, schema]) => {
  validators[name] = ajv.compile(schema);
});

/**
 * 验证 API 响应数据
 * @param {string} schemaName - Schema 名称
 * @param {object} data - 要验证的数据
 * @param {object} options - 验证选项
 * @returns {object} 验证结果 {valid, errors}
 */
export function validateApiResponse(schemaName, data, options = {}) {
  const { silent = false, logErrors = true } = options;
  
  if (!validators[schemaName]) {
    const errorMsg = `Schema "${schemaName}" not found`;
    if (!silent) {
      console.error(errorMsg);
    }
    return { valid: false, errors: [errorMsg] };
  }
  
  const validator = validators[schemaName];
  const valid = validator(data);
  
  if (!valid && logErrors) {
    console.error(`API Response validation failed for schema "${schemaName}":`, validator.errors);
  }
  
  return {
    valid,
    errors: valid ? null : validator.errors
  };
}

/**
 * 创建带验证的 API 请求包装器
 * @param {Function} apiCall - 原始 API 调用函数
 * @param {string} schemaName - 响应数据的 schema 名称
 * @param {object} options - 验证选项
 * @returns {Function} 包装后的 API 调用函数
 */
export function withValidation(apiCall, schemaName, options = {}) {
  return async (...args) => {
    const response = await apiCall(...args);
    
    // 仅在开发环境验证，或者当 options.validateInProduction 为 true 时
    if (process.env.NODE_ENV === 'development' || options.validateInProduction) {
      const validationResult = validateApiResponse(schemaName, response, options);
      
      // 如果验证失败且 options.throwOnInvalid 为 true，则抛出错误
      if (!validationResult.valid && options.throwOnInvalid) {
        throw new Error(`API 响应验证失败: ${JSON.stringify(validationResult.errors)}`);
      }
      
      // 添加验证结果到响应对象
      if (options.attachValidationResult) {
        response._validationResult = validationResult;
      }
    }
    
    return response;
  };
}

/**
 * 全局配置对象，可以设置默认验证行为
 */
export const validationConfig = {
  enabled: process.env.NODE_ENV === 'development', // 默认只在开发环境启用
  silent: false,                                 // 默认将错误输出到控制台
  throwOnInvalid: false,                         // 默认不抛出错误
  attachValidationResult: false                  // 默认不附加验证结果到响应对象
};

/**
 * 设置全局验证配置
 * @param {object} config - 配置对象
 */
export function configureValidation(config) {
  Object.assign(validationConfig, config);
}

export default {
  validateApiResponse,
  withValidation,
  validationConfig,
  configureValidation
};