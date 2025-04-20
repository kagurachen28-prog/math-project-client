import axios from 'axios';

// Use environment variable with fallback to localhost for development
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8888/api';

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true // Enable sending cookies with all requests
});

// Add auth interceptor from mathService.js
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Cache storage for exam API responses
const examCache = {
  examLists: {}, // Cache for exam lists by type, competition_id, year
  examDetails: {}, // Cache for individual exam details
  examStats: {}, // Cache for exam statistics
  cacheExpiry: {},
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
};

/**
 * Check if cache for the given key is valid
 * @param {string} cacheKey - The key in the cache to check
 * @returns {boolean} Whether the cache is valid
 */
const isCacheValid = (cacheKey) => {
  const expiryTime = examCache.cacheExpiry[cacheKey];
  return expiryTime && Date.now() < expiryTime;
};

/**
 * Generate a cache key for exam lists
 * @param {string} type - Exam type: 'official', 'mock', 'ai_generated', or 'all'
 * @param {Object} filters - Additional filters like competition_id, year, etc.
 * @returns {string} Cache key
 */
const generateListCacheKey = (type, filters = {}) => {
  return `${type}-${JSON.stringify(filters)}`;
};

/**
 * Generate a cache key for a specific exam
 * @param {string} type - Exam type
 * @param {string} id - Exam ID
 * @returns {string} Cache key
 */
const generateDetailCacheKey = (type, id) => {
  return `${type}-${id}`;
};

/**
 * Get a list of exams with filtering options
 * @param {Object} options - Options for fetching exams
 * @param {string} options.type - Exam type: 'official', 'mock', 'ai_generated', or 'all'
 * @param {string} [options.competition_id] - Filter by competition ID
 * @param {number} [options.year] - Filter by year
 * @param {string} [options.language='en'] - Language for exam content
 * @param {string} [options.user_id] - Filter by user ID (for non-official exams)
 * @param {boolean} [options.forceRefresh=false] - Whether to bypass cache
 * @returns {Promise<Array>} List of exams
 */
export const getExams = async ({
  type = 'all',
  competition_id,
  year,
  language = 'en',
  user_id,
  forceRefresh = false
}) => {
  const cacheKey = generateListCacheKey(type, {
    competition_id,
    year,
    language,
    user_id
  });

  // Return cached data if valid and not forcing refresh
  if (!forceRefresh && isCacheValid(cacheKey) && examCache.examLists[cacheKey]) {
    console.log(`Using cached exam list for ${type}`);
    return examCache.examLists[cacheKey];
  }

  try {
    // Use the unified endpoint with type parameter
    const response = await apiClient.get('/exams', {
      params: {
        type,
        competition_id,
        year,
        language,
        user_id
      }
    });

    // Cache the response
    examCache.examLists[cacheKey] = response.data;
    examCache.cacheExpiry[cacheKey] = Date.now() + examCache.CACHE_DURATION;

    return response.data;
  } catch (error) {
    console.error(`Failed to fetch exams of type ${type}:`, error);
    throw error;
  }
};

/**
 * Get a specific exam by ID and type
 * @param {string} id - Exam ID
 * @param {string} type - Exam type: 'official', 'mock', or 'ai_generated'
 * @param {Object} options - Additional options
 * @param {string} [options.language='en'] - Language for exam content
 * @param {boolean} [options.forceRefresh=false] - Whether to bypass cache
 * @returns {Promise<Object>} Exam details
 */
export const getExamById = async (id, type, {
  language = 'en',
  forceRefresh = false
} = {}) => {
  if (!id || !type) {
    throw new Error('Exam ID and type are required');
  }

  const cacheKey = generateDetailCacheKey(type, id);

  // Return cached data if valid and not forcing refresh
  if (!forceRefresh && isCacheValid(cacheKey) && examCache.examDetails[cacheKey]) {
    console.log(`Using cached exam details for ${type} exam ${id}`);
    return examCache.examDetails[cacheKey];
  }

  try {
    // Use the unified endpoint with ID path parameter and type query parameter
    const response = await apiClient.get(`/exams/${id}`, {
      params: {
        type,
        language
      }
    });

    // Cache the response
    examCache.examDetails[cacheKey] = response.data;
    examCache.cacheExpiry[cacheKey] = Date.now() + examCache.CACHE_DURATION;

    return response.data;
  } catch (error) {
    console.error(`Failed to fetch ${type} exam ${id}:`, error);
    throw error;
  }
};

/**
 * Create a new exam
 * @param {Object} examData - Exam data to create
 * @param {string} examData.type - Exam type: 'official', 'mock', or 'ai_generated'
 * @returns {Promise<Object>} Created exam
 */
export const createExam = async (examData) => {
  if (!examData || !examData.type) {
    throw new Error('Exam data with type is required');
  }

  try {
    // Use the unified endpoint with type in the request body
    const response = await apiClient.post('/exams', examData);
    
    // Invalidate relevant cache entries
    const typeKey = generateListCacheKey(examData.type);
    const allKey = generateListCacheKey('all');
    delete examCache.examLists[typeKey];
    delete examCache.examLists[allKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to create ${examData.type} exam:`, error);
    throw error;
  }
};

/**
 * Update an existing exam
 * @param {string} id - Exam ID
 * @param {Object} examData - Updated exam data
 * @param {string} examData.type - Exam type: 'official', 'mock', or 'ai_generated'
 * @returns {Promise<Object>} Updated exam
 */
export const updateExam = async (id, examData) => {
  if (!id || !examData || !examData.type) {
    throw new Error('Exam ID and exam data with type are required');
  }

  try {
    // Use the unified endpoint with type parameter
    const response = await apiClient.put(`/exams/${id}`, examData);
    
    // Invalidate relevant cache entries
    const detailKey = generateDetailCacheKey(examData.type, id);
    const typeKey = generateListCacheKey(examData.type);
    const allKey = generateListCacheKey('all');
    delete examCache.examDetails[detailKey];
    delete examCache.examLists[typeKey];
    delete examCache.examLists[allKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to update ${examData.type} exam ${id}:`, error);
    throw error;
  }
};

/**
 * Delete an exam
 * @param {string} id - Exam ID
 * @param {string} type - Exam type: 'official', 'mock', or 'ai_generated'
 * @returns {Promise<Object>} Deletion response
 */
export const deleteExam = async (id, type) => {
  if (!id || !type) {
    throw new Error('Exam ID and type are required');
  }

  try {
    // Use the unified endpoint with type parameter
    const response = await apiClient.delete(`/exams/${id}`, {
      params: { type }
    });
    
    // Invalidate relevant cache entries
    const detailKey = generateDetailCacheKey(type, id);
    const typeKey = generateListCacheKey(type);
    const allKey = generateListCacheKey('all');
    delete examCache.examDetails[detailKey];
    delete examCache.examLists[typeKey];
    delete examCache.examLists[allKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to delete ${type} exam ${id}:`, error);
    throw error;
  }
};

/**
 * Add problems to an exam
 * @param {string} examId - Exam ID
 * @param {string} type - Exam type: 'official', 'mock', or 'ai_generated'
 * @param {Array} problems - Array of problem IDs or problem objects to add
 * @returns {Promise<Object>} Response
 */
export const addProblemsToExam = async (examId, type, problems) => {
  if (!examId || !type || !problems) {
    throw new Error('Exam ID, type, and problems are required');
  }

  try {
    const response = await apiClient.post(`/exams/${examId}/problems`, {
      type,
      problems
    });
    
    // Invalidate the exam detail cache
    const detailKey = generateDetailCacheKey(type, examId);
    delete examCache.examDetails[detailKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to add problems to ${type} exam ${examId}:`, error);
    throw error;
  }
};

/**
 * Get exam statistics
 * @param {Object} options - Options for fetching statistics
 * @param {string} [options.type] - Filter by exam type
 * @param {string} [options.competition_id] - Filter by competition ID
 * @param {number} [options.year] - Filter by year
 * @param {boolean} [options.forceRefresh=false] - Whether to bypass cache
 * @returns {Promise<Object>} Exam statistics
 */
export const getExamStats = async ({
  type,
  competition_id,
  year,
  forceRefresh = false
} = {}) => {
  const cacheKey = `stats-${type || 'all'}-${competition_id || 'all'}-${year || 'all'}`;

  // Return cached data if valid and not forcing refresh
  if (!forceRefresh && isCacheValid(cacheKey) && examCache.examStats[cacheKey]) {
    console.log(`Using cached exam statistics`);
    return examCache.examStats[cacheKey];
  }

  try {
    const response = await apiClient.get('/exams/stats', {
      params: {
        type,
        competition_id,
        year
      }
    });
    
    // Cache the response
    examCache.examStats[cacheKey] = response.data;
    examCache.cacheExpiry[cacheKey] = Date.now() + examCache.CACHE_DURATION;
    
    return response.data;
  } catch (error) {
    console.error('Failed to fetch exam statistics:', error);
    throw error;
  }
};

/**
 * Permission-related functions for exam access control
 */

/**
 * Get the current user from local storage or API
 * @returns {Promise<Object|null>} User object or null if not logged in
 */
export const getCurrentUser = async () => {
  try {
    // Try to get user info from API
    const response = await apiClient.get('/user/profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
};

/**
 * Check if user has permission to perform an action on an exam
 * @param {Object} exam - The exam object
 * @param {string} action - The action to check: 'view', 'edit', 'delete', 'share'
 * @param {Object|null} user - User object, if not provided will fetch current user
 * @returns {Promise<boolean>} Whether the user has permission
 */
export const hasExamPermission = async (exam, action, user = null) => {
  if (!exam) return false;
  
  // Get current user if not provided
  const currentUser = user || await getCurrentUser();
  if (!currentUser) return false;

  // Admin has all permissions
  if (currentUser.roles && currentUser.roles.includes('admin')) {
    return true;
  }

  // Check type-specific permissions
  switch (exam.type) {
    case 'official':
      // Only admins can edit/delete official exams, but anyone can view them
      return action === 'view';

    case 'mock':
    case 'ai_generated':
      // Owners can do anything with their exams
      if (exam.user_id === currentUser.id) {
        return true;
      }
      
      // Public exams can be viewed by anyone
      if (exam.is_public && action === 'view') {
        return true;
      }
      
      // Check if user is in shared_with array for specific permissions
      if (exam.shared_with && Array.isArray(exam.shared_with)) {
        const userShare = exam.shared_with.find(share => 
          share.user_id === currentUser.id
        );
        
        if (userShare) {
          switch (action) {
            case 'view':
              return true;
            case 'edit':
              return userShare.permissions.includes('edit');
            case 'delete':
              return false; // Only owner can delete
            case 'share':
              return userShare.permissions.includes('share');
            default:
              return false;
          }
        }
      }
      
      return false;
      
    default:
      return false;
  }
};

/**
 * Share an exam with other users
 * @param {string} examId - Exam ID
 * @param {string} type - Exam type
 * @param {Array} shareSettings - Array of {user_id, permissions} objects
 * @returns {Promise<Object>} Response
 */
export const shareExam = async (examId, type, shareSettings) => {
  if (!examId || !type || !shareSettings) {
    throw new Error('Exam ID, type, and share settings are required');
  }
  
  try {
    const response = await apiClient.post(`/exams/${examId}/share`, {
      type,
      share_settings: shareSettings
    });
    
    // Invalidate the exam detail cache
    const detailKey = generateDetailCacheKey(type, examId);
    delete examCache.examDetails[detailKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to share ${type} exam ${examId}:`, error);
    throw error;
  }
};

/**
 * Get users with whom an exam is shared
 * @param {string} examId - Exam ID
 * @param {string} type - Exam type
 * @returns {Promise<Array>} Array of {user_id, user_name, permissions} objects
 */
export const getExamSharing = async (examId, type) => {
  if (!examId || !type) {
    throw new Error('Exam ID and type are required');
  }
  
  try {
    const response = await apiClient.get(`/exams/${examId}/sharing`, {
      params: { type }
    });
    
    return response.data;
  } catch (error) {
    console.error(`Failed to get sharing for ${type} exam ${examId}:`, error);
    throw error;
  }
};

/**
 * Update exam visibility (public/private)
 * @param {string} examId - Exam ID
 * @param {string} type - Exam type
 * @param {boolean} isPublic - Whether the exam should be public
 * @returns {Promise<Object>} Updated exam
 */
export const updateExamVisibility = async (examId, type, isPublic) => {
  if (!examId || !type) {
    throw new Error('Exam ID and type are required');
  }
  
  try {
    const response = await apiClient.patch(`/exams/${examId}/visibility`, {
      type,
      is_public: isPublic
    });
    
    // Invalidate relevant cache entries
    const detailKey = generateDetailCacheKey(type, examId);
    const typeKey = generateListCacheKey(type);
    const allKey = generateListCacheKey('all');
    delete examCache.examDetails[detailKey];
    delete examCache.examLists[typeKey];
    delete examCache.examLists[allKey];
    
    return response.data;
  } catch (error) {
    console.error(`Failed to update visibility for ${type} exam ${examId}:`, error);
    throw error;
  }
};

/**
 * Compatibility methods for backward compatibility
 */

// Legacy method to get official exams
export const getOfficialExams = (options = {}) => {
  return getExams({ ...options, type: 'official' });
};

// Legacy method to get mock exams
export const getMockExams = (options = {}) => {
  return getExams({ ...options, type: 'mock' });
};

// Legacy method to get AI-generated exams
export const getAIGeneratedExams = (options = {}) => {
  return getExams({ ...options, type: 'ai_generated' });
};

// Legacy method to get an official exam by ID
export const getOfficialExamById = (id, options = {}) => {
  return getExamById(id, 'official', options);
};

// Legacy method to get a mock exam by ID
export const getMockExamById = (id, options = {}) => {
  return getExamById(id, 'mock', options);
};

// Legacy method to get an AI-generated exam by ID
export const getAIGeneratedExamById = (id, options = {}) => {
  return getExamById(id, 'ai_generated', options);
};

export default {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  addProblemsToExam,
  getExamStats,
  // Permission control functions
  getCurrentUser,
  hasExamPermission,
  shareExam,
  getExamSharing,
  updateExamVisibility,
  // Legacy methods
  getOfficialExams,
  getMockExams,
  getAIGeneratedExams,
  getOfficialExamById,
  getMockExamById,
  getAIGeneratedExamById
};