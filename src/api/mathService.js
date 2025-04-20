import axios from 'axios';

// Use environment variable with fallback to localhost for development
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8888/api';

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true // Enable sending cookies with all requests
});

// Cache storage for API responses
const apiCache = {
  knowledgeAggregate: null,
  mockProblemsAggregate: null,
  cacheExpiry: {},
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
};

// Add auth interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Attached token to request:', token.substring(0, 20) + '...');
  } else {
    console.error('No auth token found in localStorage');
  }
  return config;
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    // Network or server connectivity errors
    if (!error.response) {
      console.error('Network Error: Unable to connect to the server');
      // You could dispatch a global notification here or trigger a UI feedback
      return Promise.reject({
        message: 'Unable to connect to server. Please check your internet connection.',
        originalError: error
      });
    }

    const { status, data } = error.response;
    console.error(`API Error: ${status}`, data);

    // Handle different error status codes
    switch (status) {
      case 401: // Unauthorized
        localStorage.removeItem('authToken');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login?session_expired=true';
        }
        break;
      case 403: // Forbidden
        // Handle permission errors
        break;
      case 404: // Not Found
        // Handle resource not found
        break;
      case 500: case 502: case 503: case 504: // Server errors
        // Handle server errors
        break;
      default:
        // Handle other errors
        break;
    }
    return Promise.reject(error);
  }
);

// New method to check if cache is valid
const isCacheValid = (cacheKey) => {
  if (!apiCache[cacheKey]) return false;
  
  const expiryTime = apiCache.cacheExpiry[cacheKey];
  if (!expiryTime || Date.now() > expiryTime) return false;
  
  return true;
};

// New aggregated data fetch methods with caching
export const getAggregatedKnowledgeData = async (forceRefresh = false) => {
  if (!forceRefresh && isCacheValid('knowledgeAggregate')) {
    console.log('Using cached knowledge data');
    return apiCache.knowledgeAggregate;
  }

  try {
    const response = await apiClient.get(`/knowledge/aggregate`);
    
    // Cache the response data
    apiCache.knowledgeAggregate = response.data;
    apiCache.cacheExpiry.knowledgeAggregate = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached knowledge aggregate data');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch aggregated knowledge data:', error);
    throw error;
  }
};

export const getAggregatedMockProblemsData = async (forceRefresh = false) => {
  if (!forceRefresh && isCacheValid('mockProblemsAggregate')) {
    console.log('Using cached mock problems data');
    return apiCache.mockProblemsAggregate;
  }

  try {
    // Use the unified problems/aggregate endpoint with type=mock parameter
    const response = await apiClient.get(`/problems/aggregate`, {
      params: { type: 'mock' }
    });
    
    // Cache the response data
    apiCache.mockProblemsAggregate = response.data;
    apiCache.cacheExpiry.mockProblemsAggregate = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached mock problems aggregate data');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch aggregated mock problems data:', error);
    throw error;
  }
};

// Method to prefetch essential data on login to avoid multiple sequential requests
export const prefetchEssentialData = async () => {
  console.log('Prefetching essential application data...');
  try {
    // Fetch all aggregated data in parallel
    const [knowledgeData, problemsData] = await Promise.all([
      getAggregatedKnowledgeData(true),  // Force refresh
      getAggregatedMockProblemsData(true) // Force refresh
    ]);
    
    console.log('All essential data prefetched successfully');
    return { knowledgeData, problemsData };
  } catch (error) {
    console.error('Error prefetching essential data:', error);
    throw error;
  }
};

// Modify existing methods to use cached data when possible

// Knowledge APIs
export const getKnowledgeCategoryCount = async () => {
  try {
    const aggregatedData = await getAggregatedKnowledgeData();
    return aggregatedData.totalCategories;
  } catch (error) {
    // Fallback to original API if aggregated endpoint fails
    const response = await apiClient.get(`/knowledge/category/count`);
    return response.data.count;
  }
};

export const getKnowledgeCategoryList = async () => {
  try {
    const aggregatedData = await getAggregatedKnowledgeData();
    return aggregatedData.categories;
  } catch (error) {
    // Fallback to original API
    const response = await apiClient.get(`/knowledge/category/list`);
    return response.data;
  }
};

export const getKnowledgeSubcategoryCount = async (category) => {
  const response = await apiClient.get(`/knowledge/category/subcategory/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getKnowledgeSubcategoryList = async (category) => {
  const response = await apiClient.get(`/knowledge/category/subcategory/list`, {
    params: { category }
  });
  return response.data;
};

export const getFormulaCountByCategory = async (category) => {
  try {
    const aggregatedData = await getAggregatedKnowledgeData();
    return { count: aggregatedData.categoryCounts[category] || 0 };
  } catch (error) {
    // Fallback to original API
    const response = await apiClient.get(`/knowledge/category/formula/count`, {
      params: { category }
    });
    return response.data;
  }
};

export const getFormulaList = async (category, from = 0, to = 100) => {
  const response = await apiClient.get(`/knowledge/category/formula/list`, {
    params: { category, from, to }
  });
  return response.data;
};

// Mock Problem APIs
export const getMockProblemCategoryCount = async () => {
  try {
    const aggregatedData = await getAggregatedMockProblemsData();
    return aggregatedData.totalCategories;
  } catch (error) {
    // Fallback to original API
    const response = await apiClient.get(`/mock-problems/category/count`);
    return response.data.count;
  }
};

export const getMockProblemCategoryList = async () => {
  try {
    const aggregatedData = await getAggregatedMockProblemsData();
    return aggregatedData.categories;
  } catch (error) {
    // Fallback to original API
    const response = await apiClient.get(`/mock-problems/category/list`);
    return response.data;
  }
};

export const getMockProblemCountByCategory = async (category) => {
  try {
    const aggregatedData = await getAggregatedMockProblemsData();
    return { count: aggregatedData.categoryCounts[category] || 0 };
  } catch (error) {
    // Fallback to original API
    const response = await apiClient.get(`/mock-problems/category/problem/count`, {
      params: { category }
    });
    return response.data;
  }
};

export const getMockProblemsByCategory = async (category) => {
  const response = await apiClient.get(`/mock-problems/category/problem/list`, {
    params: { category }
  });
  return response.data;
};

export const getPaginatedMockProblemsByCategory = async (category, from = 0, to = 100) => {
  const response = await apiClient.get(`/mock-problems/category/problem/list`, {
    params: { category, from, to }
  });
  return response.data;
};

// Legacy Problem APIs for backward compatibility
export const getProblemCategoryCount = getMockProblemCategoryCount;
export const getProblemCategoryList = getMockProblemCategoryList;
export const getProblemCountByCategory = getMockProblemCountByCategory;
export const getProblemsByCategory = getMockProblemsByCategory;
export const getPaginatedProblemsByCategory = getPaginatedMockProblemsByCategory;

// New Problems APIs based on updated schema
export const getProblemsCount = async (filters = {}) => {
  const response = await apiClient.get('/problems/count', { params: filters });
  return response.data.count;
};

export const getProblems = async (params = {}) => {
  const response = await apiClient.get('/problems', { params });
  return response.data;
};

export const getProblemById = async (id) => {
  const response = await apiClient.get(`/problems/${id}`);
  return response.data;
};

export const createProblem = async (problemData) => {
  const response = await apiClient.post('/problems', problemData);
  return response.data;
};

export const updateProblem = async (id, problemData) => {
  const response = await apiClient.put(`/problems/${id}`, problemData);
  return response.data;
};

export const deleteProblem = async (id) => {
  const response = await apiClient.delete(`/problems/${id}`);
  return response.data;
};

export const getKnowledgeTags = async () => {
  const response = await apiClient.get('/problems/tags');
  return response.data;
};

export const getBatchProblems = async (ids) => {
  const response = await apiClient.post('/problems/batch', { ids });
  return response.data;
};

export const getLegacyProblem = async (id, type = 'mock') => {
  const response = await apiClient.get(`/problems/legacy/${id}`, { params: { type } });
  return response.data;
};

// Past Paper Problems APIs
export const getPastPaperProblems = async (paperId) => {
  const response = await apiClient.get(`/past-paper-problems/list`, {
    params: { paperId }
  });
  return response.data;
};

export const getPastPaperProblemDetail = async (id) => {
  const response = await apiClient.get(`/past-paper-problems/detail/${id}`);
  return response.data;
};

export const createPastPaperProblem = async (problemData) => {
  const response = await apiClient.post(`/past-paper-problems`, problemData);
  return response.data;
};

export const updatePastPaperProblem = async (id, problemData) => {
  const response = await apiClient.put(`/past-paper-problems/${id}`, problemData);
  return response.data;
};

export const deletePastPaperProblem = async (id) => {
  const response = await apiClient.delete(`/past-paper-problems/${id}`);
  return response.data;
};

export const getImage = async (name) => {
  const response = await apiClient.get(`/images/${name}`, {
    responseType: 'blob'
  });
  return URL.createObjectURL(response.data);
};

// Exam APIs
export const getRandomExamQuestions = async (count) => {
  const response = await apiClient.get(`/exam/random`, {
    params: { count }
  });
  return response.data;
};

// Competition APIs
export const getCompetitionCount = async () => {
  const response = await apiClient.get(`/competitions/count`);
  return response.data.count;
};

export const getCompetitionList = async (lang) => {
  const response = await apiClient.get(`/competitions/list`, {
    params: { lang }
  });
  return response.data;
};

export const getCompetitionDetail = async (abbr) => {
  const response = await apiClient.get(`/competitions/detail`, {
    params: { abbr }
  });
  return response.data;
};

export const createCompetition = async (competitionData) => {
  const response = await apiClient.post('/competitions', competitionData);
  return response.data;
};

export const updateCompetition = async (id, competitionData) => {
  const response = await apiClient.put(`/competitions/${id}`, competitionData);
  return response.data;
};

export const deleteCompetition = async (id) => {
  const response = await apiClient.delete(`/competitions/${id}`);
  return response.data;
};

// Competition Rules APIs
export const getCompetitionRules = async (competitionId, year) => {
  const response = await apiClient.get(`/competitions/${competitionId}/rules`, {
    params: { year }
  });
  return response.data;
};

export const createCompetitionRule = async (competitionId, ruleData) => {
  const response = await apiClient.post(`/competitions/${competitionId}/rules`, ruleData);
  return response.data;
};

export const updateCompetitionRule = async (competitionId, ruleId, ruleData) => {
  const response = await apiClient.put(`/competitions/${competitionId}/rules/${ruleId}`, ruleData);
  return response.data;
};

export const deleteCompetitionRule = async (competitionId, ruleId) => {
  const response = await apiClient.delete(`/competitions/${competitionId}/rules/${ruleId}`);
  return response.data;
};

// Past Papers APIs
export const getPaperYears = async () => {
  const response = await apiClient.get(`/papers/years`);
  return response.data;
};

export const getPapersList = async (year, competitionId) => {
  const response = await apiClient.get(`/papers/list`, {
    params: { year, competitionId }
  });
  return response.data;
};

export const getPapersByCompetition = async (competitionId) => {
  const response = await apiClient.get(`/papers/by-competition`, {
    params: { competitionId }
  });
  return response.data;
};

export const getPaperDetail = async (paperId) => {
  const response = await apiClient.get(`/papers/detail`, {
    params: { paperId }
  });
  return response.data;
};

export const submitPaperAnswers = async (paperId, answers) => {
  const response = await apiClient.post(`/papers/submit`, {
    paperId, 
    answers
  });
  return response.data;
};

export const getPaperHistory = async () => {
  const response = await apiClient.get(`/papers/history`);
  return response.data;
};
