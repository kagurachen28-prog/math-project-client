/**
 * Knowledge Points API Service (Legacy version)
 * 
 * This service provides methods for interacting with the legacy non-i18n
 * knowledge points API endpoints. Used for backward compatibility.
 */

import axios from 'axios';
import { API_BASE_URL } from './config';

/**
 * Service for interacting with the legacy knowledge points API
 */
class KnowledgeService {
  /**
   * Get all categories
   * @returns {Promise<Array>} Array of category objects
   */
  static async getCategories() {
    try {
      const response = await axios.get(`${API_BASE_URL}/knowledge/categories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  /**
   * Get subcategories for a category
   * @param {string} category - The category name
   * @returns {Promise<Array>} Array of subcategory objects
   */
  static async getSubcategories(category) {
    try {
      const response = await axios.get(`${API_BASE_URL}/knowledge/subcategories?category=${category}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching subcategories for category '${category}':`, error);
      throw error;
    }
  }

  /**
   * Get knowledge points for a category and subcategory
   * @param {string} category - The category name
   * @param {string} subcategory - The subcategory name
   * @returns {Promise<Array>} Array of knowledge point objects
   */
  static async getKnowledgePoints(category, subcategory) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/knowledge/points?category=${category}&subcategory=${subcategory}`
      );
      return response.data;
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
   * @returns {Promise<Object>} The knowledge point object
   */
  static async getKnowledgePointById(id) {
    try {
      const response = await axios.get(`${API_BASE_URL}/knowledge/point/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching knowledge point with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * Search knowledge points
   * @param {string} query - The search query
   * @returns {Promise<Array>} Array of matching knowledge points
   */
  static async searchKnowledgePoints(query) {
    try {
      const response = await axios.get(`${API_BASE_URL}/knowledge/search?q=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error(`Error searching knowledge points with query '${query}':`, error);
      throw error;
    }
  }
}

export default KnowledgeService;