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

export const getCategoryCount = async () => {
  const response = await apiClient.get(`/category/count`);
  return response.data.count;
};

export const getCategoryList = async () => {
  const response = await apiClient.get(`/category/list`);
  return response.data;
};

export const getSubcategoryCount = async (category) => {
  const response = await apiClient.get(`/category/subcategory/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getSubcategoryList = async (category) => {
  const response = await apiClient.get(`/category/subcategory/list`, {
    params: { category }
  });
  return response.data;
};

export const getFormulaCount = async (category) => {
  const response = await apiClient.get(`/category/formula/count`, {
    params: { category }
  });
  return response.data.count;
};

export const getFormulaList = async (category, from = 0, to = 100) => {
  const response = await apiClient.get(`/category/formula/list`, {
    params: { category, from, to }
  });
  return response.data;
};
