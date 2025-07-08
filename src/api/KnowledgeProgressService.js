import axios from 'axios';

// Cache storage for knowledge progress API responses
const progressCache = {
  userProgress: {},
  problemsWithProgress: {},
  problemWithProgress: {},
  cacheExpiry: {},
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes for user progress data
  PROBLEM_CACHE_DURATION: 2 * 60 * 1000, // 2 minutes for problem progress data
};

// Check if cache is valid
const isCacheValid = (cacheKey) => {
  const expiryTime = progressCache.cacheExpiry[cacheKey];
  if (!expiryTime) return false;
  
  const now = Date.now();
  return now < expiryTime;
};

// Set cache with expiry
const setCache = (cacheKey, data, duration = progressCache.CACHE_DURATION) => {
  progressCache.cacheExpiry[cacheKey] = Date.now() + duration;
  return data;
};

// Clear cache for a specific user or all caches
const clearUserCache = (userId = null) => {
  if (userId) {
    // Clear specific user's cache
    Object.keys(progressCache.userProgress).forEach(key => {
      if (key.startsWith(`user_${userId}_`)) {
        delete progressCache.userProgress[key];
        delete progressCache.cacheExpiry[key];
      }
    });
    Object.keys(progressCache.problemsWithProgress).forEach(key => {
      if (key.includes(`_user_${userId}`)) {
        delete progressCache.problemsWithProgress[key];
        delete progressCache.cacheExpiry[key];
      }
    });
    Object.keys(progressCache.problemWithProgress).forEach(key => {
      if (key.includes(`_user_${userId}`)) {
        delete progressCache.problemWithProgress[key];
        delete progressCache.cacheExpiry[key];
      }
    });
  } else {
    // Clear all caches
    progressCache.userProgress = {};
    progressCache.problemsWithProgress = {};
    progressCache.problemWithProgress = {};
    progressCache.cacheExpiry = {};
  }
};

/**
 * Service for managing user knowledge progress
 */
class KnowledgeProgressService {
  /**
   * Get user's knowledge progress with statistics
   * @param {number} userId - The user ID
   * @returns {Promise<Object>} Knowledge progress with statistics
   */
  static async getUserKnowledgeProgress(userId) {
    const cacheKey = `user_${userId}_progress`;
    
    // Check cache first
    if (isCacheValid(cacheKey) && progressCache.userProgress[cacheKey]) {
      console.log(`Using cached knowledge progress for user ${userId}`);
      return progressCache.userProgress[cacheKey];
    }
    
    try {
      const response = await axios.get(`/api/user-knowledge-progress/${userId}/knowledge-progress`);
      const progressData = response.data;
      
      // Cache the response
      progressCache.userProgress[cacheKey] = progressData;
      setCache(cacheKey, progressData);
      
      console.log(`Fetched and cached knowledge progress for user ${userId}`);
      return progressData;
    } catch (error) {
      console.error('Error fetching knowledge progress:', error);
      throw error;
    }
  }

  /**
   * Update progress for a specific knowledge point
   * @param {number} userId - The user ID
   * @param {number} knowledgePointId - The knowledge point ID
   * @param {string} status - Progress status ('not_started', 'in_progress', 'completed')
   * @param {number|null} proficiencyLevel - Optional proficiency level (1-5)
   * @returns {Promise<Object>} The updated knowledge progress
   */
  static async updateKnowledgeProgress(userId, knowledgePointId, status, proficiencyLevel = null) {
    try {
      const response = await axios.put(
        `/api/user-knowledge-progress/${userId}/knowledge-progress/${knowledgePointId}`,
        {
          status,
          proficiency_level: proficiencyLevel
        }
      );
      
      // Clear user's cache after update since progress has changed
      clearUserCache(userId);
      console.log(`Cleared cache for user ${userId} after progress update`);
      
      return response.data;
    } catch (error) {
      console.error('Error updating knowledge progress:', error);
      throw error;
    }
  }

  /**
   * Batch update knowledge progress
   * @param {number} userId - The user ID
   * @param {Array} items - Array of knowledge progress items to update
   * @returns {Promise<Object>} Result of the batch update
   */
  static async batchUpdateKnowledgeProgress(userId, items) {
    try {
      const response = await axios.post(
        `/api/user-knowledge-progress/${userId}/knowledge-progress/batch`,
        { items }
      );
      
      // Clear user's cache after batch update since progress has changed
      clearUserCache(userId);
      console.log(`Cleared cache for user ${userId} after batch progress update`);
      
      return response.data;
    } catch (error) {
      console.error('Error batch updating knowledge progress:', error);
      throw error;
    }
  }

  /**
   * Get problems with knowledge progress information
   * @param {Object} params - Query parameters
   * @param {number} userId - The user ID
   * @returns {Promise<Object>} Problems with knowledge progress
   */
  static async getProblemsWithProgress(params, userId) {
    // Create cache key based on params and user ID
    const paramString = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join('&');
    const cacheKey = `problems_${paramString}_user_${userId}`;
    
    // Check cache first
    if (isCacheValid(cacheKey) && progressCache.problemsWithProgress[cacheKey]) {
      console.log(`Using cached problems with progress for user ${userId}`);
      return progressCache.problemsWithProgress[cacheKey];
    }
    
    try {
      // Add user_id to the query parameters
      const queryParams = {
        ...params,
        user_id: userId
      };
      
      // Convert the object to a query string
      const queryString = Object.entries(queryParams)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&');
      
      const response = await axios.get(`/api/problems?${queryString}`);
      const problemsData = response.data;
      
      // Cache the response
      progressCache.problemsWithProgress[cacheKey] = problemsData;
      setCache(cacheKey, problemsData, progressCache.PROBLEM_CACHE_DURATION);
      
      console.log(`Fetched and cached problems with progress for user ${userId}`);
      return problemsData;
    } catch (error) {
      console.error('Error fetching problems with progress:', error);
      throw error;
    }
  }

  /**
   * Get a problem with knowledge progress information
   * @param {number|string} problemId - The problem ID
   * @param {number} userId - The user ID
   * @returns {Promise<Object>} Problem with knowledge progress
   */
  static async getProblemWithProgress(problemId, userId) {
    const cacheKey = `problem_${problemId}_user_${userId}`;
    
    // Check cache first
    if (isCacheValid(cacheKey) && progressCache.problemWithProgress[cacheKey]) {
      console.log(`Using cached problem ${problemId} with progress for user ${userId}`);
      return progressCache.problemWithProgress[cacheKey];
    }
    
    try {
      const response = await axios.get(`/api/problems/${problemId}?user_id=${userId}`);
      const problemData = response.data;
      
      // Cache the response
      progressCache.problemWithProgress[cacheKey] = problemData;
      setCache(cacheKey, problemData, progressCache.PROBLEM_CACHE_DURATION);
      
      console.log(`Fetched and cached problem ${problemId} with progress for user ${userId}`);
      return problemData;
    } catch (error) {
      console.error('Error fetching problem with progress:', error);
      throw error;
    }
  }

  /**
   * Clear cache for a specific user
   * @param {number} userId - The user ID
   */
  static clearUserCache(userId) {
    clearUserCache(userId);
  }

  /**
   * Clear all progress cache
   */
  static clearAllCache() {
    clearUserCache();
  }

  /**
   * Get cache info for debugging
   */
  static getCacheInfo() {
    return {
      userProgressCount: Object.keys(progressCache.userProgress).length,
      problemsWithProgressCount: Object.keys(progressCache.problemsWithProgress).length,
      problemWithProgressCount: Object.keys(progressCache.problemWithProgress).length,
      expiryCount: Object.keys(progressCache.cacheExpiry).length
    };
  }
}

export default KnowledgeProgressService; 