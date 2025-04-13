import axios from 'axios';

const API_BASE = 'http://localhost:8888/api';

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true // Enable sending cookies with all requests
});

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
    console.error('API Error:', error.response?.status, error.response?.data);
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Knowledge APIs
export const getKnowledgeCategoryCount = async () => {
  const response = await apiClient.get(`/knowledge/category/count`);
  return response.data.count;
};

export const getKnowledgeCategoryList = async () => {
  const response = await apiClient.get(`/knowledge/category/list`);
  return response.data;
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
  const response = await apiClient.get(`/knowledge/category/formula/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getFormulaList = async (category, from = 0, to = 100) => {
  const response = await apiClient.get(`/knowledge/category/formula/list`, {
    params: { category, from, to }
  });
  return response.data;
};

// Mock Problem APIs
export const getMockProblemCategoryCount = async () => {
  const response = await apiClient.get(`/mock-problems/category/count`);
  return response.data.count;
};

export const getMockProblemCategoryList = async () => {
  const response = await apiClient.get(`/mock-problems/category/list`);
  return response.data;
};

export const getMockProblemCountByCategory = async (category) => {
  const response = await apiClient.get(`/mock-problems/category/problem/count`, {
    params: { category }
  });
  return response.data.count;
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

export const getCompetitionList = async () => {
  const response = await apiClient.get(`/competitions/list`);
  return response.data;
};

export const getCompetitionDetail = async (abbr) => {
  const response = await apiClient.get(`/competitions/detail`, {
    params: { abbr }
  });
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
