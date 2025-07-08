import axios, { AxiosInstance } from 'axios';
import { 
  ApiResponse, 
  User, 
  LoginRequest,
  KnowledgePoint,
  PaginatedResponse,
  CreateKnowledgePointRequest,
  UpdateReadStatusRequest
} from '@iamtouchskyer/math-project-types';

class ApiService {
  private client: AxiosInstance;
  
  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8888/api',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
      return config;
    });
    
    // Handle responses
    this.client.interceptors.response.use(
      (response) => {
        console.log('API Response:', response.config.url, response.data);
        return response.data;
      },
      (error) => {
        console.error('API Error:', error.config?.url, error.response?.data || error.message);
        if (error.response?.status === 401) {
          // Handle unauthorized
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }
  
  // Auth endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; token: string }>> {
    return this.client.post('/auth/login', credentials);
  }
  
  async logout(): Promise<ApiResponse<void>> {
    return this.client.post('/auth/logout');
  }
  
  // User endpoints
  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.client.get('/users/me');
  }
  
  async updateUser(id: number, updates: Partial<User>): Promise<ApiResponse<User>> {
    return this.client.put(`/users/${id}`, updates);
  }
  
  // Knowledge endpoints
  async getKnowledgePoints(params: {
    category?: string;
    offset?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<KnowledgePoint>>> {
    return this.client.get('/knowledge/points', { params });
  }
  
  async getKnowledgePoint(id: number): Promise<ApiResponse<KnowledgePoint>> {
    return this.client.get(`/knowledge/points/${id}`);
  }
  
  async createKnowledgePoint(data: CreateKnowledgePointRequest): Promise<ApiResponse<KnowledgePoint>> {
    return this.client.post('/knowledge/points', data);
  }
  
  async updateReadStatus(
    knowledgePointId: number, 
    data: UpdateReadStatusRequest
  ): Promise<ApiResponse<void>> {
    return this.client.post('/knowledge-read-status/toggle', {
      knowledgePointId,
      isRead: data.is_read
    });
  }

  async getBatchReadStatus(
    knowledgePointIds: number[]
  ): Promise<ApiResponse<{ knowledgePointId: number; isRead: boolean }[]>> {
    return this.client.post('/knowledge-read-status/batch-status', {
      knowledgePointIds
    });
  }
  
  // Category endpoints
  async getCategories(): Promise<ApiResponse<string[]>> {
    return this.client.get('/knowledge/categories');
  }
}

export default new ApiService();