import { useState, useEffect, useRef, useCallback } from 'react';

// 全局请求缓存和防抖管理
const globalRequestCache = new Map();
const pendingRequests = new Map();

/**
 * 优化的API调用钩子，提供缓存、防抖和重复请求防护
 * @param {Function} apiFunction - API调用函数
 * @param {any} deps - 依赖项数组，当依赖变化时会重新请求
 * @param {Object} options - 配置选项
 * @param {number} options.cacheTime - 缓存时间（毫秒），默认15分钟
 * @param {number} options.debounceTime - 防抖时间（毫秒），默认300毫秒
 * @param {boolean} options.immediate - 是否立即执行，默认true
 * @param {string} options.cacheKey - 自定义缓存键
 */
const useOptimizedApi = (apiFunction, deps = [], options = {}) => {
  const {
    cacheTime = 15 * 60 * 1000, // 15分钟
    debounceTime = 300, // 300毫秒
    immediate = true,
    cacheKey: customCacheKey
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const mountedRef = useRef(true);
  const debounceTimeoutRef = useRef(null);
  const lastDepsRef = useRef(deps);
  const requestIdRef = useRef(0);

  // 生成缓存键
  const generateCacheKey = useCallback(() => {
    if (customCacheKey) return customCacheKey;
    
    const depsString = JSON.stringify(deps);
    const functionName = apiFunction.name || 'anonymous';
    return `${functionName}_${depsString}`;
  }, [deps, customCacheKey, apiFunction]);

  // 检查缓存是否有效
  const isCacheValid = useCallback((cacheKey) => {
    const cached = globalRequestCache.get(cacheKey);
    if (!cached) return false;
    
    const now = Date.now();
    return now - cached.timestamp < cacheTime;
  }, [cacheTime]);

  // 执行API请求
  const executeRequest = useCallback(async (requestId) => {
    const cacheKey = generateCacheKey();
    
    // 检查缓存
    if (isCacheValid(cacheKey)) {
      const cached = globalRequestCache.get(cacheKey);
      if (mountedRef.current && requestId === requestIdRef.current) {
        setData(cached.data);
        setLoading(false);
        setError(null);
      }
      return cached.data;
    }

    // 检查是否有正在进行的相同请求
    if (pendingRequests.has(cacheKey)) {
      return pendingRequests.get(cacheKey);
    }

    // 创建新的请求Promise
    const requestPromise = (async () => {
      try {
        if (mountedRef.current && requestId === requestIdRef.current) {
          setLoading(true);
          setError(null);
        }

        const result = await apiFunction();

        // 缓存结果
        globalRequestCache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });

        if (mountedRef.current && requestId === requestIdRef.current) {
          setData(result);
          setLoading(false);
        }

        return result;
      } catch (err) {
        if (mountedRef.current && requestId === requestIdRef.current) {
          setError(err);
          setLoading(false);
        }
        throw err;
      } finally {
        // 清除待处理请求
        pendingRequests.delete(cacheKey);
      }
    })();

    // 存储待处理请求
    pendingRequests.set(cacheKey, requestPromise);
    
    return requestPromise;
  }, [apiFunction, generateCacheKey, isCacheValid]);

  // 手动触发请求
  const refetch = useCallback((force = false) => {
    const currentRequestId = ++requestIdRef.current;
    
    if (force) {
      const cacheKey = generateCacheKey();
      globalRequestCache.delete(cacheKey);
      pendingRequests.delete(cacheKey);
    }

    // 清除之前的防抖定时器
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // 设置防抖
    debounceTimeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        executeRequest(currentRequestId);
      }
    }, debounceTime);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [executeRequest, generateCacheKey, debounceTime]);

  // 检查依赖是否改变
  const depsChanged = useCallback(() => {
    const current = JSON.stringify(deps);
    const previous = JSON.stringify(lastDepsRef.current);
    return current !== previous;
  }, [deps]);

  // 监听依赖变化
  useEffect(() => {
    lastDepsRef.current = deps;
    
    if (immediate && (depsChanged() || !data)) {
      refetch();
    }

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  // 清理函数
  useEffect(() => {
    mountedRef.current = true;
    
    return () => {
      mountedRef.current = false;
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    data,
    loading,
    error,
    refetch,
    clearCache: () => {
      const cacheKey = generateCacheKey();
      globalRequestCache.delete(cacheKey);
      pendingRequests.delete(cacheKey);
    }
  };
};

// 清理全局缓存的工具函数
export const clearGlobalCache = () => {
  globalRequestCache.clear();
  pendingRequests.clear();
};

// 获取缓存状态的工具函数
export const getCacheStats = () => {
  return {
    cacheSize: globalRequestCache.size,
    pendingRequestsSize: pendingRequests.size,
    cacheKeys: Array.from(globalRequestCache.keys())
  };
};

export default useOptimizedApi;