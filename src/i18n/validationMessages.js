/**
 * Validation Error Message Translations
 * 
 * This file contains translations for schema validation error messages
 * to provide consistent, localized validation feedback across the application.
 */

const validationMessages = {
  'en-US': {
    // Common validation messages
    required: '{field} is required',
    type: '{field} has an invalid type',
    format: '{field} has an invalid format',
    minLength: '{field} must be at least {min} characters',
    maxLength: '{field} must be at most {max} characters',
    minimum: '{field} must be greater than or equal to {min}',
    maximum: '{field} must be less than or equal to {max}',
    enum: '{field} must be one of: {values}',
    pattern: '{field} has an invalid format',
    
    // User schema specific messages
    'user.email.format': 'Please enter a valid email address',
    'user.email.required': 'Email address is required',
    'user.name.required': 'Username is required',
    'user.password.required': 'Password is required',
    'user.password.minLength': 'Password must be at least 8 characters',
    'user.provider.enum': 'Invalid authentication provider',
    'user.role.enum': 'Invalid user role',
    'user.confirmPassword.match': 'Passwords do not match',
    'user.agreement.required': 'You must agree to the terms',
    
    // Exam result schema specific messages
    'exam_result.id.format': 'Invalid exam result ID format',
    'exam_result.user_id.required': 'User ID is required',
    'exam_result.user_id.type': 'User ID must be a number',
    'exam_result.exam_id.required': 'Exam ID is required',
    'exam_result.exam_id.format': 'Invalid exam ID format',
    'exam_result.status.required': 'Status is required',
    'exam_result.status.enum': 'Status must be one of: in_progress, completed, graded, or expired',
    'exam_result.start_time.required': 'Start time is required',
    'exam_result.start_time.format': 'Invalid start time format',
    'exam_result.submit_time.format': 'Invalid submit time format',
    'exam_result.total_score.minimum': 'Total score must be 0 or greater',
    'exam_result.passing_score.minimum': 'Passing score must be 0 or greater',
    'exam_result.time_spent_seconds.minimum': 'Time spent must be 0 or greater',
    
    // Password validation messages
    'password.strength.weak': 'Weak password',
    'password.strength.medium': 'Medium-strength password',
    'password.strength.strong': 'Strong password',
    'password.uppercase': 'Password must contain at least one uppercase letter',
    'password.lowercase': 'Password must contain at least one lowercase letter',
    'password.number': 'Password must contain at least one number',
    'password.minLength': 'Password must be at least 8 characters long',
    'password.mismatch': 'Passwords do not match'
  },
  'zh-CN': {
    // Common validation messages
    required: '{field}是必填项',
    type: '{field}类型无效',
    format: '{field}格式无效',
    minLength: '{field}长度不能少于{min}个字符',
    maxLength: '{field}长度不能超过{max}个字符',
    minimum: '{field}必须大于或等于{min}',
    maximum: '{field}必须小于或等于{max}',
    enum: '{field}必须是以下值之一：{values}',
    pattern: '{field}格式无效',
    
    // User schema specific messages
    'user.email.format': '请输入有效的电子邮箱地址',
    'user.email.required': '电子邮箱地址是必填项',
    'user.name.required': '用户名是必填项',
    'user.password.required': '密码是必填项',
    'user.password.minLength': '密码长度不能少于8个字符',
    'user.provider.enum': '无效的身份验证提供者',
    'user.role.enum': '无效的用户角色',
    'user.confirmPassword.match': '两次输入的密码不一致',
    'user.agreement.required': '您必须同意用户协议',
    
    // Exam result schema specific messages
    'exam_result.id.format': '考试结果ID格式无效',
    'exam_result.user_id.required': '用户ID是必填项',
    'exam_result.user_id.type': '用户ID必须是数字',
    'exam_result.exam_id.required': '考试ID是必填项',
    'exam_result.exam_id.format': '考试ID格式无效',
    'exam_result.status.required': '状态是必填项',
    'exam_result.status.enum': '状态必须是：进行中、已完成、已评分或已过期',
    'exam_result.start_time.required': '开始时间是必填项',
    'exam_result.start_time.format': '开始时间格式无效',
    'exam_result.submit_time.format': '提交时间格式无效',
    'exam_result.total_score.minimum': '总分必须大于或等于0',
    'exam_result.passing_score.minimum': '及格分数必须大于或等于0',
    'exam_result.time_spent_seconds.minimum': '用时必须大于或等于0',
    
    // Password validation messages
    'password.strength.weak': '弱密码',
    'password.strength.medium': '中等强度密码',
    'password.strength.strong': '强密码',
    'password.uppercase': '密码必须包含至少一个大写字母',
    'password.lowercase': '密码必须包含至少一个小写字母',
    'password.number': '密码必须包含至少一个数字',
    'password.minLength': '密码长度不能少于8个字符',
    'password.mismatch': '两次输入的密码不一致'
  }
};

export default validationMessages;