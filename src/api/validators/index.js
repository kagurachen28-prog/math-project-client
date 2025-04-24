/**
 * API 验证工具索引文件
 * 集中导出所有验证相关功能
 */

// 导出基础验证工具
export * from './apiValidator';

// 导出具体 API 验证实现
export { default as validatedExamAPI, validateExamResponse } from './examValidator';

// 默认导出所有验证工具
import apiValidator from './apiValidator';
import validatedExamAPI from './examValidator';

export default {
  ...apiValidator,
  validatedExamAPI
};