import axios from 'axios';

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
    try {
      const response = await axios.get(`/api/user-knowledge-progress/${userId}/knowledge-progress`);
      return response.data;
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
      return response.data;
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
    try {
      const response = await axios.get(`/api/problems/${problemId}?user_id=${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching problem with progress:', error);
      throw error;
    }
  }
}

export default KnowledgeProgressService; 