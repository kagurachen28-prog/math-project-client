/**
 * Knowledge Points i18n API Service
 * 
 * This service provides methods for interacting with the internationalized
 * knowledge points API endpoints.
 */

import axios from 'axios';
import { getEnv } from '../utils/envHelper';

const API_BASE_URL = getEnv('VITE_APP_API_BASE_URL', 'http://localhost:8888/api');
const API_V2_BASE_URL = `${API_BASE_URL}/v2`;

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
 * Service for interacting with the knowledge points i18n API
 */
class KnowledgePointsI18nService {
  /**
   * Get all categories
   * @returns {Promise<Array>} Array of category objects
   */
  static async getCategories() {
    try {
      const response = await authAxios.get(`/v2/categories`);
      return response.data.categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  /**
   * Get a specific category by key
   * @param {string} categoryKey - The category key
   * @returns {Promise<Object>} The category object
   */
  static async getCategory(categoryKey) {
    try {
      const response = await authAxios.get(`/v2/categories/${categoryKey}`);
      return response.data.category;
    } catch (error) {
      console.error(`Error fetching category '${categoryKey}':`, error);
      throw error;
    }
  }

  /**
   * Get all subcategories for a category
   * @param {string} categoryKey - The category key
   * @returns {Promise<Array>} Array of subcategory objects
   */
  static async getSubcategories(categoryKey) {
    try {
      const response = await authAxios.get(`/v2/categories/${categoryKey}/subcategories`);
      return response.data.subcategories;
    } catch (error) {
      console.error(`Error fetching subcategories for category '${categoryKey}':`, error);
      throw error;
    }
  }

  /**
   * Get all knowledge points for a category
   * @param {string} categoryKey - The category key
   * @returns {Promise<Array>} Array of knowledge point objects
   */
  static async getKnowledgePointsByCategory(categoryKey) {
    try {
      const response = await authAxios.get(`/v2/categories/${categoryKey}/knowledge-points`);
      return response.data.knowledgePoints;
    } catch (error) {
      console.error(`Error fetching knowledge points for category '${categoryKey}':`, error);
      throw error;
    }
  }

  /**
   * Get all knowledge points for a subcategory
   * @param {string} categoryKey - The category key
   * @param {string} subcategoryKey - The subcategory key
   * @returns {Promise<Array>} Array of knowledge point objects
   */
  static async getKnowledgePointsBySubcategory(categoryKey, subcategoryKey) {
    try {
      const response = await authAxios.get(
        `/v2/categories/${categoryKey}/subcategories/${subcategoryKey}/knowledge-points`
      );
      return response.data.knowledgePoints;
    } catch (error) {
      console.error(
        `Error fetching knowledge points for subcategory '${subcategoryKey}' in category '${categoryKey}':`,
        error
      );
      throw error;
    }
  }

  /**
   * Get a specific knowledge point by ID
   * @param {number} id - The knowledge point ID
   * @returns {Promise<Object>} The knowledge point object
   */
  static async getKnowledgePointById(id) {
    try {
      const response = await authAxios.get(`/v2/knowledge-points/${id}`);
      return response.data.knowledgePoint;
    } catch (error) {
      console.error(`Error fetching knowledge point with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get a knowledge point by content key
   * @param {string} contentKey - The content key
   * @returns {Promise<Object>} The knowledge point object
   */
  static async getKnowledgePointByContentKey(contentKey) {
    try {
      const response = await authAxios.get(`/v2/knowledge-points/content/${contentKey}`);
      return response.data.knowledgePoint;
    } catch (error) {
      console.error(`Error fetching knowledge point with content key '${contentKey}':`, error);
      throw error;
    }
  }

  /**
   * Get aggregated data for all knowledge points
   * @returns {Promise<Object>} Aggregated data object
   */
  static async getAggregateData() {
    try {
      const response = await authAxios.get(`/v2/aggregate`);
      return response.data;
    } catch (error) {
      console.error('Error fetching aggregate data:', error);
      throw error;
    }
  }
}

export default KnowledgePointsI18nService;