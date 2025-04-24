/**
 * API 验证工具使用示例
 * 本文件演示了如何在组件中使用 API 响应验证工具
 */

import React, { useState, useEffect } from 'react';
import { validatedExamAPI, configureValidation } from '../validators';

// 配置全局验证行为
configureValidation({
  enabled: process.env.NODE_ENV === 'development', // 只在开发环境启用
  throwOnInvalid: false, // 不抛出错误
  attachValidationResult: true // 附加验证结果到响应
});

/**
 * 使用带验证的 API 的 React Hook
 * @param {number} examId - 考试ID
 * @param {string} examType - 考试类型
 * @returns {Object} 包含考试数据、加载状态和错误的对象
 */
export function useValidatedExam(examId, examType = 'official') {
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    
    const fetchExam = async () => {
      try {
        // 使用带验证的 API
        const response = await validatedExamAPI.getExamById(examId, examType);
        
        if (isMounted) {
          setExam(response);
          setLoading(false);
          
          // 检查验证结果
          if (response._validationResult && !response._validationResult.valid) {
            console.warn('Exam data validation failed:', response._validationResult.errors);
            setValidationError(response._validationResult.errors);
          } else {
            setValidationError(null);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error fetching exam:', err);
          setError(err);
          setLoading(false);
        }
      }
    };
    
    fetchExam();
    
    return () => {
      isMounted = false;
    };
  }, [examId, examType]);

  return { exam, loading, error, validationError };
}

/**
 * 考试数据展示组件示例
 */
const ExamDetailWithValidation = ({ examId, examType = 'official' }) => {
  const { exam, loading, error, validationError } = useValidatedExam(examId, examType);

  if (loading) return <div>加载中...</div>;
  if (error) return <div>加载失败: {error.message}</div>;
  
  return (
    <div className="exam-detail">
      {/* 数据验证警告提示（仅在开发环境显示） */}
      {process.env.NODE_ENV === 'development' && validationError && (
        <div className="validation-warning">
          <h3>数据验证警告</h3>
          <pre>{JSON.stringify(validationError, null, 2)}</pre>
        </div>
      )}
      
      {/* 考试详情内容 */}
      {exam && (
        <>
          <h2>{exam.title || `${examType} Exam ${examId}`}</h2>
          <div className="exam-meta">
            <p>Competition: {exam.competition_id}</p>
            <p>Year: {exam.year}</p>
            <p>Type: {exam.paper_type}</p>
            {exam.duration_minutes && <p>Duration: {exam.duration_minutes} minutes</p>}
          </div>
          
          {/* 其他考试详情... */}
        </>
      )}
    </div>
  );
};

export default ExamDetailWithValidation;