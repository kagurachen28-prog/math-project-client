/**
 * 环境变量辅助工具 - 兼容Vite和CRA的环境变量访问
 */

// 判断是否在Vite环境
const isVite = typeof import.meta !== 'undefined' && typeof import.meta.env !== 'undefined';

/**
 * 获取环境变量，兼容Vite和CRA格式
 * @param {string} key - 环境变量名称
 * @param {*} defaultValue - 默认值
 * @returns {*} 环境变量值或默认值
 */
export const getEnv = (key, defaultValue = undefined) => {
  if (isVite) {
    // Vite环境使用import.meta.env
    return import.meta.env[key] || defaultValue;
  } else {
    // 非Vite环境（如Jest测试或CRA）使用process.env
    return process.env[key] || defaultValue;
  }
};

/**
 * 获取API基础URL
 * @returns {string} API基础URL
 */
export const getApiBaseUrl = () => {
  return getEnv('REACT_APP_API_URL', 'http://localhost:8888/api');
};

/**
 * 检查当前是否为开发环境
 * @returns {boolean} 是否为开发环境
 */
export const isDevelopment = () => {
  return getEnv('NODE_ENV') === 'development';
};

/**
 * 检查当前是否为生产环境
 * @returns {boolean} 是否为生产环境
 */
export const isProduction = () => {
  return getEnv('NODE_ENV') === 'production';
};

/**
 * 检查当前是否为测试环境
 * @returns {boolean} 是否为测试环境
 */
export const isTest = () => {
  return getEnv('NODE_ENV') === 'test';
};

// 为了向后兼容，导出常量
export const API_BASE_URL = getApiBaseUrl();
export const IS_DEV = isDevelopment();
export const IS_PROD = isProduction();
export const IS_TEST = isTest();
