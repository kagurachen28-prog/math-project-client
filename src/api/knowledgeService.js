import axios from 'axios';

const API_BASE = 'http://localhost:8888/api/knowledge';

// Create axios instance with auth
const apiClient = axios.create({
  baseURL: API_BASE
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

// Add response interceptor for error logging
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

export const getCategoryCount = async () => {
  const response = await apiClient.get(`/categories/count`);
  return response.data.count;
};

export const getSubcategoryCount = async (category) => {
  const response = await apiClient.get(`/subcategories/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getKnowledgePointsCount = async (category) => {
  const response = await apiClient.get(`/category-points/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getKnowledgePoints = async (category, subcategory, from = 0, to = 100) => {
  const response = await apiClient.get(`/points`, {
    params: subcategory ? { category, subcategory, from, to } : { category, from, to }
  });
  return response.data;
};
