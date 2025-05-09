import axios from 'axios';
import { showRateLimitModal } from './rateLimitHandler';

// 基础API URL，优先使用环境变量，否则使用默认值
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8888/api';

// 创建axios实例
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true // 启用跨域请求时发送cookies
});

// 请求拦截器 - 添加认证令牌
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理各种错误情况
apiClient.interceptors.response.use(
  response => response,
  error => {
    // 网络或服务器连接错误
    if (!error.response) {
      console.error('网络错误：无法连接到服务器');
      return Promise.reject({
        message: '无法连接到服务器，请检查您的网络连接。',
        originalError: error
      });
    }

    const { status, data } = error.response;
    console.error(`API错误: ${status}`, data);

    // 处理不同状态码
    switch (status) {
      case 401: // 未授权
        localStorage.removeItem('authToken');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?session_expired=true';
        }
        break;
        
      case 429: // 请求过多
        // 获取重试时间（如果服务端提供）
        const retryAfter = error.response.headers['retry-after'] 
          ? parseInt(error.response.headers['retry-after'], 10) * 1000
          : 60000; // 默认1分钟
        
        // 显示限流提示
        showRateLimitModal(retryAfter);
        
        // 返回被拒绝的promise，但提供更友好的错误信息
        return Promise.reject({
          ...error,
          isRateLimit: true,
          retryAfter,
          message: '请求频率过高，请稍后再试'
        });
        
      case 403: // 禁止访问
        // 处理权限错误
        break;
        
      case 404: // 未找到
        // 处理资源未找到
        break;
        
      case 500: case 502: case 503: case 504: // 服务器错误
        // 处理服务器错误
        break;
        
      default:
        // 处理其他错误
        break;
    }
    
    return Promise.reject(error);
  }
);

export default apiClient; 