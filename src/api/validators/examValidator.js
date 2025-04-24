/**
 * 考试 API 响应验证
 * 将 API 验证工具应用于 examService
 */

import { withValidation, validateApiResponse } from './apiValidator';
import examService from '../../examService';

// 定义考试 API 验证映射
const examValidationSchemas = {
  // 原始 API 调用函数到 Schema 名称的映射
  getExamById: 'exam_official',
  getExams: 'exam_list_response'
};

/**
 * 带验证的考试 API
 */
const validatedExamAPI = {
  // 通用考试 API 函数
  getExams: withValidation(examService.getExams, 'exam_list_response'),
  getExamById: withValidation(examService.getExamById, 'exam_official'),
  
  // 按类型的具体 API 函数
  getOfficialExams: withValidation(examService.getOfficialExams, 'exam_list_response'),
  getOfficialExamById: withValidation(examService.getOfficialExamById, 'exam_official'),
  
  getMockExams: withValidation(examService.getMockExams, 'exam_list_response'),
  getMockExamById: withValidation(examService.getMockExamById, 'exam_official'),
  
  getAIGeneratedExams: withValidation(examService.getAIGeneratedExams, 'exam_list_response'),
  getAIGeneratedExamById: withValidation(examService.getAIGeneratedExamById, 'exam_official'),
  
  // 其他 API 函数，保持原样
  createExam: examService.createExam,
  updateExam: examService.updateExam,
  deleteExam: examService.deleteExam,
  addProblemsToExam: examService.addProblemsToExam,
  getExamStats: examService.getExamStats,
  getCurrentUser: examService.getCurrentUser,
  hasExamPermission: examService.hasExamPermission,
  shareExam: examService.shareExam,
  getExamSharing: examService.getExamSharing,
  updateExamVisibility: examService.updateExamVisibility
};

/**
 * 手动验证考试 API 响应
 * 
 * @param {string} apiName - API 函数名称
 * @param {object} data - API 响应数据
 * @param {object} options - 验证选项
 * @returns {object} 验证结果
 */
export function validateExamResponse(apiName, data, options = {}) {
  const schemaName = examValidationSchemas[apiName] || 'exam_official';
  return validateApiResponse(schemaName, data, options);
}

export default validatedExamAPI;