import apiClient from '../utils/apiClient';

/**
 * 批量API请求服务
 * 将多个API请求合并为单个请求，减少服务器负载
 */

// 批量请求队列
const batchQueue = new Map();
const BATCH_DELAY = 50; // 50ms 批量延迟

/**
 * 批量获取竞赛信息
 * @param {Array} competitionIds - 竞赛ID数组
 * @returns {Promise<Array>} 竞赛信息数组
 */
export const batchGetCompetitions = async (competitionIds) => {
  const uniqueIds = [...new Set(competitionIds)];
  
  try {
    const response = await apiClient.post('/competitions/batch', {
      ids: uniqueIds
    });
    return response.data;
  } catch (error) {
    console.error('Batch get competitions failed:', error);
    throw error;
  }
};

/**
 * 批量获取试卷信息
 * @param {Array} paperIds - 试卷ID数组
 * @returns {Promise<Array>} 试卷信息数组
 */
export const batchGetPapers = async (paperIds) => {
  const uniqueIds = [...new Set(paperIds)];
  
  try {
    const response = await apiClient.post('/past-papers/batch', {
      ids: uniqueIds
    });
    return response.data;
  } catch (error) {
    console.error('Batch get papers failed:', error);
    throw error;
  }
};

/**
 * 批量获取知识点状态
 * @param {Array} knowledgePointIds - 知识点ID数组
 * @returns {Promise<Array>} 知识点状态数组
 */
export const batchGetKnowledgeStatus = async (knowledgePointIds) => {
  const uniqueIds = [...new Set(knowledgePointIds)];
  
  try {
    const response = await apiClient.post('/knowledge/batch-status', {
      ids: uniqueIds
    });
    return response.data;
  } catch (error) {
    console.error('Batch get knowledge status failed:', error);
    throw error;
  }
};

/**
 * 通用批量请求处理器
 * @param {string} batchKey - 批量请求的键
 * @param {Function} batchFunction - 批量处理函数
 * @param {any} item - 要批量处理的项目
 * @returns {Promise} 批量处理结果
 */
const batchRequest = (batchKey, batchFunction, item) => {
  return new Promise((resolve, reject) => {
    // 获取或创建批量队列
    if (!batchQueue.has(batchKey)) {
      batchQueue.set(batchKey, {
        items: [],
        promises: [],
        timeout: null
      });
    }

    const batch = batchQueue.get(batchKey);
    
    // 添加到队列
    batch.items.push(item);
    batch.promises.push({ resolve, reject });

    // 清除之前的定时器
    if (batch.timeout) {
      clearTimeout(batch.timeout);
    }

    // 设置新的批量处理定时器
    batch.timeout = setTimeout(async () => {
      const currentItems = [...batch.items];
      const currentPromises = [...batch.promises];
      
      // 清空队列
      batch.items = [];
      batch.promises = [];
      batch.timeout = null;

      try {
        // 执行批量请求
        const results = await batchFunction(currentItems);
        
        // 解析结果给各个promise
        currentPromises.forEach((promise, index) => {
          const result = Array.isArray(results) ? results[index] : results;
          promise.resolve(result);
        });
      } catch (error) {
        // 批量请求失败，拒绝所有promise
        currentPromises.forEach(promise => {
          promise.reject(error);
        });
      }
    }, BATCH_DELAY);
  });
};

/**
 * 获取单个竞赛信息（使用批量请求）
 * @param {number} competitionId - 竞赛ID
 * @returns {Promise} 竞赛信息
 */
export const getCompetitionBatched = (competitionId) => {
  return batchRequest('competitions', batchGetCompetitions, competitionId);
};

/**
 * 获取单个试卷信息（使用批量请求）
 * @param {number} paperId - 试卷ID
 * @returns {Promise} 试卷信息
 */
export const getPaperBatched = (paperId) => {
  return batchRequest('papers', batchGetPapers, paperId);
};

/**
 * 获取单个知识点状态（使用批量请求）
 * @param {number} knowledgePointId - 知识点ID
 * @returns {Promise} 知识点状态
 */
export const getKnowledgeStatusBatched = (knowledgePointId) => {
  return batchRequest('knowledgeStatus', batchGetKnowledgeStatus, knowledgePointId);
};

/**
 * 清理所有批量队列
 */
export const clearBatchQueues = () => {
  batchQueue.forEach(batch => {
    if (batch.timeout) {
      clearTimeout(batch.timeout);
    }
  });
  batchQueue.clear();
};

/**
 * 获取批量队列状态（用于调试）
 */
export const getBatchQueueStats = () => {
  const stats = {};
  batchQueue.forEach((batch, key) => {
    stats[key] = {
      itemsCount: batch.items.length,
      promisesCount: batch.promises.length,
      hasPendingTimeout: !!batch.timeout
    };
  });
  return stats;
};