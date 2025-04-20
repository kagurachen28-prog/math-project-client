import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8888/api';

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
  return config;
});

/**
 * Knowledge Service
 * 
 * This service provides methods to interact with the internationalized knowledge points API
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
  static async getKnowledgePoints(category, subcategory, appLangCode) {
    try {
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      // Updated API pattern - use subcategory as a query parameter
      const response = await authAxios.get(
        `/knowledge/knowledge-points/${category}?subcategory=${subcategory}&lang=${apiLangCode}`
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
   * Get all knowledge points for a category
   * @param {string} category - The category name
   * @param {string} appLangCode - Optional app language code (defaults to current language)
   * @returns {Promise<Object>} Object with subcategories as keys and arrays of knowledge points as values
   */
  static async getCategoryKnowledgePoints(category, appLangCode) {
    try {
      const apiLangCode = appLangCode 
        ? this.toApiLanguage(appLangCode)
        : this.getCurrentApiLanguage();
        
      const response = await authAxios.get(
        `/knowledge/category-knowledge-points/${category}?lang=${apiLangCode}`
      );
      return response.data.knowledge_points_by_subcategory;
    } catch (error) {
      console.error(`Error fetching knowledge points for category '${category}':`, error);
      throw error;
    }
  }
  
  /**
   * Create a new knowledge point
   * @param {Object} knowledgePoint - The base knowledge point data
   * @param {Object} translations - Translations object with app language codes as keys
   * @returns {Promise<Object>} The created knowledge point
   */
  static async createKnowledgePoint(knowledgePoint, translations) {
    try {
      // Convert app language codes to API language codes in translations
      const apiTranslations = {};
      
      Object.entries(translations).forEach(([appLangCode, translation]) => {
        const apiLangCode = this.toApiLanguage(appLangCode);
        apiTranslations[apiLangCode] = translation;
      });
      
      const response = await authAxios.post(`/knowledge/knowledge-point`, {
        knowledgePoint,
        translations: apiTranslations
      });
      return response.data.knowledge_point;
    } catch (error) {
      console.error('Error creating knowledge point:', error);
      throw error;
    }
  }
  
  /**
   * Update translations for a knowledge point
   * @param {number} id - The knowledge point ID
   * @param {Object} translations - Translations object with app language codes as keys
   * @returns {Promise<boolean>} True if successful
   */
  static async updateKnowledgePointTranslations(id, translations) {
    try {
      // Convert app language codes to API language codes in translations
      const apiTranslations = {};
      
      Object.entries(translations).forEach(([appLangCode, translation]) => {
        const apiLangCode = this.toApiLanguage(appLangCode);
        apiTranslations[apiLangCode] = translation;
      });
      
      const response = await authAxios.put(
        `/knowledge/knowledge-point/${id}/translations`,
        { translations: apiTranslations }
      );
      return response.data.success;
    } catch (error) {
      console.error(`Error updating translations for knowledge point with ID '${id}':`, error);
      throw error;
    }
  }
  
  /**
   * Delete a knowledge point
   * @param {number} id - The knowledge point ID
   * @returns {Promise<boolean>} True if successful
   */
  static async deleteKnowledgePoint(id) {
    try {
      const response = await authAxios.delete(`/knowledge/knowledge-point/${id}`);
      return response.data.success;
    } catch (error) {
      console.error(`Error deleting knowledge point with ID '${id}':`, error);
      throw error;
    }
  }
}

export default KnowledgeService;