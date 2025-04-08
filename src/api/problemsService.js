import axios from 'axios';

const API_BASE = 'http://localhost:8888/api/problems';

export const getProblemCategoriesCount = async () => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const response = await axios.get(`${API_BASE}/category/count`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data.count;
  } catch (error) {
    console.error('Error fetching problem categories count:', error);
    throw error;
  }
};

export const getProblemCategoriesList = async () => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const response = await axios.get(`${API_BASE}/category/list`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching problem categories list:', error);
    throw error;
  }
};

export const getProblemCountByCategory = async (category) => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const response = await axios.get(
      `${API_BASE}/category/problem/count?category=${encodeURIComponent(category)}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data.count;
  } catch (error) {
    console.error('Error fetching problem count by category:', error);
    throw error;
  }
};

export const getProblemsByCategory = async (category) => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const response = await axios.get(
      `${API_BASE}/category/problem/list?category=${encodeURIComponent(category)}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching problems by category:', error);
    throw error;
  }
};

export const getPaginatedProblemsByCategory = async (category, from = 0, to = 100) => {
  try {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const response = await axios.get(
      `${API_BASE}/category/problem/list?category=${encodeURIComponent(category)}&from=${from}&to=${to}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching paginated problems:', error);
    throw error;
  }
};
