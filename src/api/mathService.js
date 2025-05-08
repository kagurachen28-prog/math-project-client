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
  competitions: {}, // 新增存储竞赛详情的缓存对象
  problems: {},     // 存储问题详情的缓存
  formulaLists: {}, // 存储公式列表的缓存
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
export const prefetchEssentialData = async (forceClearCache = false) => {
  console.log('Prefetching essential application data...');
  
  if (forceClearCache) {
    // 清除所有缓存
    clearCache();
  }
  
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
  const cacheKey = `subcategoryList_${category}`;
  
  if (isCacheValid(cacheKey)) {
    console.log(`Using cached subcategory list for ${category}`);
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get(`/knowledge/category/subcategory/list`, {
      params: { category }
    });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log(`Fetched and cached subcategory list for ${category}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch subcategory list for ${category}:`, error);
    throw error;
  }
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
  const cacheKey = `formulaList_${category}_${from}_${to}`;
  
  if (isCacheValid(cacheKey)) {
    console.log(`Using cached formula list for ${category}`);
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get(`/knowledge/category/formula/list`, {
      params: { category, from, to }
    });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log(`Fetched and cached formula list for ${category}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch formula list for ${category}:`, error);
    throw error;
  }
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
  const cacheKey = `mockProblems_${category}_all`;
  
  if (isCacheValid(cacheKey)) {
    console.log(`Using cached all mock problems for category ${category}`);
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get(`/mock-problems/category/problem/list`, {
      params: { category }
    });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log(`Fetched and cached all mock problems for category ${category}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch all mock problems for category ${category}:`, error);
    throw error;
  }
};

export const getPaginatedMockProblemsByCategory = async (category, from = 0, to = 100) => {
  const cacheKey = `mockProblems_${category}_${from}_${to}`;
  
  if (isCacheValid(cacheKey)) {
    console.log(`Using cached mock problems for category ${category}`);
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get(`/mock-problems/category/problem/list`, {
      params: { category, from, to }
    });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log(`Fetched and cached mock problems for category ${category}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch mock problems for category ${category}:`, error);
    throw error;
  }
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
  // 将参数转换为排序后的查询字符串，用作缓存键
  const queryParams = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join('&');
  const cacheKey = `problems_${queryParams}`;
  
  if (isCacheValid(cacheKey)) {
    console.log('Using cached problems list');
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get('/problems', { params });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached problems list');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch problems:', error);
    throw error;
  }
};

export const getProblemById = async (id) => {
  // 确保id存在且为字符串或数字
  if (!id) {
    console.error('getProblemById called with invalid id:', id);
    throw new Error('Invalid problem ID');
  }
  
  // 确保problems缓存对象被正确初始化
  if (!apiCache.problems) {
    apiCache.problems = {};
  }
  
  // 正确检查缓存是否有效
  const cacheKey = `problem_${id}`;
  if (isCacheValid(cacheKey) && apiCache[cacheKey]) {
    console.log(`Using cached problem data for id: ${id}`);
    return apiCache[cacheKey];
  }

  try {
    console.log(`Fetching problem data for id: ${id}`);
    const response = await apiClient.get(`/problems/${id}`);
    
    // 缓存响应数据到专用键
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    // 同时缓存到problems对象中，保持向下兼容
    apiCache.problems[id] = response.data;
    
    console.log(`Fetched and cached problem data for id: ${id}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch problem with id ${id}:`, error);
    throw error;
  }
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
  const cacheKey = `competitionList_${lang}`;
  
  if (isCacheValid(cacheKey)) {
    console.log('Using cached competition list');
    return apiCache[cacheKey];
  }

  try {
    const response = await apiClient.get(`/competitions/list`, {
      params: { lang }
    });
    
    // 缓存响应数据
    apiCache[cacheKey] = response.data;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached competition list');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch competition list:', error);
    throw error;
  }
};

export const getCompetitionDetail = async (abbr) => {
  if (isCacheValid('competitions') && apiCache.competitions[abbr]) {
    console.log('Using cached competition data');
    return apiCache.competitions[abbr];
  }

  try {
    const response = await apiClient.get(`/competitions/detail`, {
      params: { abbr }
    });
    
    // Cache the response data
    apiCache.competitions[abbr] = response.data;
    apiCache.cacheExpiry.competitions = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached competition data');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch competition data:', error);
    throw error;
  }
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
  const cacheKey = `papersByCompetition_${competitionId}`;
  
  if (isCacheValid(cacheKey)) {
    console.log('Using cached papers by competition');
    return apiCache[cacheKey];
  }

  try {
    // 使用官方考试API，按照竞赛ID过滤
    const response = await apiClient.get(`/exams/official`, {
      params: { competition_id: competitionId }
    });
    
    // 转换响应格式以匹配原有的by-competition API预期格式
    const exams = response.data || [];
    
    // 按年份分组
    const years = [...new Set(exams.map(exam => exam.year))].sort((a, b) => b - a);
    const papersByYear = {};
    
    years.forEach(year => {
      papersByYear[year] = exams.filter(exam => exam.year === year);
    });
    
    const result = {
      competition: { id: competitionId },
      years,
      papersByYear
    };
    
    // 缓存处理后的数据
    apiCache[cacheKey] = result;
    apiCache.cacheExpiry[cacheKey] = Date.now() + apiCache.CACHE_DURATION;
    
    console.log('Fetched and cached papers by competition');
    return result;
  } catch (error) {
    console.error('Failed to fetch papers by competition:', error);
    throw error;
  }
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

// 添加缓存管理方法
export const clearCache = (cacheKey) => {
  if (cacheKey) {
    // 清除特定缓存
    if (cacheKey.includes('_')) {
      // 处理带有下划线的键，如 competitionList_en
      delete apiCache[cacheKey];
      delete apiCache.cacheExpiry[cacheKey];
    } else if (cacheKey === 'competitions') {
      // 清除所有竞赛详情缓存
      apiCache.competitions = {};
      delete apiCache.cacheExpiry.competitions;
    } else {
      // 清除其他类型的缓存
      delete apiCache[cacheKey];
      delete apiCache.cacheExpiry[cacheKey];
    }
    console.log(`Cleared cache for: ${cacheKey}`);
  } else {
    // 清除所有缓存
    Object.keys(apiCache).forEach(key => {
      if (key !== 'CACHE_DURATION') {
        if (typeof apiCache[key] === 'object' && apiCache[key] !== null) {
          if (Array.isArray(apiCache[key])) {
            apiCache[key] = [];
          } else {
            apiCache[key] = {};
          }
        } else {
          apiCache[key] = null;
        }
      }
    });
    apiCache.cacheExpiry = {};
    console.log('Cleared all caches');
  }
};

// 导出apiCache，方便调试
export const getApiCache = () => {
  return {
    ...apiCache,
    competitionsSize: Object.keys(apiCache.competitions || {}).length
  };
};
