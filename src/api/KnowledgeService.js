import axios from 'axios';
import { getEnv } from '../utils/envHelper';

const API_BASE_URL = getEnv('VITE_APP_API_BASE_URL', 'http://localhost:8888/api');

// Create a reusable axios instance with authentication
const authAxios = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true // Enable sending cookies with requests
});

// Add authentication token to every request
authAxios.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('KnowledgeService Request:', config.method?.toUpperCase(), config.url, config.data);
  return config;
});

// Add response interceptor for debugging
authAxios.interceptors.response.use(
  (response) => {
    console.log('KnowledgeService Response:', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('KnowledgeService Error:', error.config?.url, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Knowledge Service
 * 
 * This service provides methods to interact with the internationalized knowledge points API.
 * Note: The API is read-only - all write operations have been removed from the server.
 */
class KnowledgeService {
  /**
   * Map from application language codes to API language codes
   * @type {Object}
   */
  static languageMap = {
    'en': 'en', // English remains the same
    'zh': 'cn'  // Map from 'zh' (app) to 'cn' (API)
  };

  /**
   * Map from API language codes to application language codes
   * @type {Object}
   */
  static reverseLanguageMap = {
    'en': 'en',
    'cn': 'zh'
  };

  /**
   * Convert app language code to API language code
   * @param {string} appLangCode - The application language code
   * @returns {string} The API language code
   */
  static toApiLanguage(appLangCode) {
    return this.languageMap[appLangCode] || 'en'; // Default to English
  }

  /**
   * Convert API language code to app language code
   * @param {string} apiLangCode - The API language code
   * @returns {string} The application language code
   */
  static toAppLanguage(apiLangCode) {
    return this.reverseLanguageMap[apiLangCode] || 'en'; // Default to English
  }
  
  /**
   * Get the user's current language setting from the i18n system
   * @returns {string} The API language code
   */
  static getCurrentApiLanguage() {
    const appLanguage = localStorage.getItem('locale') || 'en';
    return this.toApiLanguage(appLanguage);
  }
  
  /**
   * Get all categories
   * @returns {Promise<Array>} Array of category names
   */
  static async getCategories() {
    try {
      const response = await authAxios.get(`/knowledge/categories`);
      return response.data.categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }
  
  /**
   * Get subcategories for a category
   * @param {string} category - The category name
   * @returns {Promise<Array>} Array of subcategory names
   */
  static async getSubcategories(category) {
    try {
      const response = await authAxios.get(`/knowledge/subcategories/${category}`);
      return response.data.subcategories;
    } catch (error) {
      console.error(`Error fetching subcategories for category '${category}':`, error);
      throw error;
    }
  }
  
  /**
   * Get knowledge points for a category and subcategory
   * @param {string} category - The category name
   * @param {string} subcategory - The subcategory name
   * @param {string} appLangCode - Optional app language code (defaults to current language)
   * @returns {Promise<Array>} Array of knowledge point objects
   */
  static async getKnowledgePoints(category, appLangCode, subcategory=null) {
    try {
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      // Use the new simplified API path
      const response = await authAxios.get(
        `/knowledge/${category}?lang=${apiLangCode}`+ (subcategory ? `&subcategory=${subcategory}` : '')
      );
      return response.data.knowledge_points;
    } catch (error) {
      console.error(
        `Error fetching knowledge points for category '${category}' and subcategory '${subcategory}':`,
        error
      );
      throw error;
    }
  }
  
  /**
   * Get a specific knowledge point by ID
   * @param {number} id - The knowledge point ID
   * @param {string} appLangCode - Optional app language code (defaults to current language)
   * @returns {Promise<Object>} The knowledge point object
   */
  static async getKnowledgePointById(id, appLangCode) {
    try {
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      const response = await authAxios.get(
        `/knowledge/knowledge-point/${id}?lang=${apiLangCode}`
      );
      return response.data.knowledge_point;
    } catch (error) {
      console.error(`Error fetching knowledge point with ID '${id}':`, error);
      throw error;
    }
  }
  
  /**
   * Get knowledge points for a category 
   * @param {string} category - The category name
   * @param {Object} options - Optional parameters
   * @param {number} options.start - Starting index for pagination (0-based)
   * @param {number} options.limit - Number of items to return
   * @param {string} options.appLangCode - Optional app language code (defaults to current language)
   * @returns {Promise<Object>} Object containing knowledge points array and pagination info
   */
  static async getKnowledgePointsByCategory(category, options = {}) {
    try {
      const { start = 0, limit = 20, appLangCode } = options;
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      // Use the new API path with pagination
      const response = await authAxios.get(
        `/knowledge/${category}?lang=${apiLangCode}&start=${start}&limit=${limit}`
      );
      
      return {
        knowledgePoints: response.data.knowledge_points,
        pagination: response.data.pagination || {
          total: response.data.knowledge_points?.length || 0,
          start,
          limit,
          hasMore: false
        }
      };
    } catch (error) {
      console.error(
        `Error fetching knowledge points for category '${category}':`,
        error
      );
      throw error;
    }
  }
  
  /**
   * Get knowledge points for a specific category and subcategory with pagination
   * @param {string} category - The category name
   * @param {string} subcategory - The subcategory name
   * @param {Object} options - Optional parameters
   * @param {number} options.start - Starting index for pagination (0-based)
   * @param {number} options.limit - Number of items to return
   * @param {string} options.appLangCode - Optional app language code (defaults to current language)
   * @returns {Promise<Object>} Object containing knowledge points array and pagination info
   */
  static async getKnowledgePointsBySubcategory(category, subcategory, options = {}) {
    try {
      const { start = 0, limit = 20, appLangCode } = options;
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      // Use the API path with subcategory and pagination
      const response = await authAxios.get(
        `/knowledge/${category}?subcategory=${subcategory}&lang=${apiLangCode}&start=${start}&limit=${limit}`
      );
      
      return {
        knowledgePoints: response.data.knowledge_points,
        pagination: response.data.pagination || {
          total: response.data.knowledge_points?.length || 0,
          start,
          limit,
          hasMore: false
        }
      };
    } catch (error) {
      console.error(
        `Error fetching knowledge points for category '${category}' and subcategory '${subcategory}':`,
        error
      );
      throw error;
    }
  }

  // Add paginated knowledge point fetching
  static async getKnowledgePointsPaginated(category, options = {}) {
    const { offset = 0, limit = 12, locale = 'en' } = options;
    const apiLangCode = this.toApiLanguage(locale);
    
    try {
      const response = await authAxios.get(`/knowledge/category/${category}/formula/list`, {
        params: { 
          offset, 
          limit, 
          lang: apiLangCode 
        }
      });
      
      return {
        knowledgePoints: response.data.data || [],
        total: response.data.total || 0
      };
    } catch (error) {
      console.error('Error fetching paginated knowledge points:', error);
      throw error;
    }
  }

  /**
   * Update knowledge point read status
   * @param {number} knowledgePointId - The knowledge point ID
   * @param {boolean} isRead - The read status
   * @returns {Promise<Object>} The API response
   */
  static async updateReadStatus(knowledgePointId, isRead) {
    try {
      const response = await authAxios.post('/knowledge-read-status/toggle', {
        knowledgePointId,
        isRead
      });
      return response.data;
    } catch (error) {
      console.error('Error updating read status:', error);
      throw error;
    }
  }

  /**
   * Get batch read status for multiple knowledge points
   * @param {Array<number>} knowledgePointIds - Array of knowledge point IDs
   * @returns {Promise<Object>} The API response with read status data
   */
  static async getBatchReadStatus(knowledgePointIds) {
    try {
      const response = await authAxios.post('/knowledge-read-status/batch-status', {
        knowledgePointIds
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching batch read status:', error);
      throw error;
    }
  }
}

export default KnowledgeService;