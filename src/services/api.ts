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

// Cache storage for user profile data
interface UserProfileCache {
  currentUser: User | null;
  categories: string[] | null;
  cacheExpiry: { [key: string]: number };
  CACHE_DURATION: number;
}

const userCache: UserProfileCache = {
  currentUser: null,
  categories: null,
  cacheExpiry: {},
  CACHE_DURATION: 10 * 60 * 1000, // 10 minutes for user profile data
};

// Check if cache is valid
const isCacheValid = (cacheKey: string): boolean => {
  const expiryTime = userCache.cacheExpiry[cacheKey];
  if (!expiryTime) return false;
  
  const now = Date.now();
  return now < expiryTime;
};

// Set cache with expiry
const setCache = (cacheKey: string, duration: number = userCache.CACHE_DURATION): void => {
  userCache.cacheExpiry[cacheKey] = Date.now() + duration;
};

// Clear user cache
const clearUserCache = (): void => {
  userCache.currentUser = null;
  userCache.categories = null;
  userCache.cacheExpiry = {};
};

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
    const result = await this.client.post('/auth/logout');
    // Clear cache on logout
    clearUserCache();
    console.log('Cleared user cache on logout');
    return result;
  }
  
  // User endpoints
  async getCurrentUser(): Promise<ApiResponse<User>> {
    const cacheKey = 'currentUser';
    
    // Check cache first
    if (isCacheValid(cacheKey) && userCache.currentUser) {
      console.log('Using cached current user');
      return Promise.resolve({ data: userCache.currentUser } as ApiResponse<User>);
    }
    
    const response = await this.client.get('/users/me');
    
    // Cache the user data
    userCache.currentUser = response.data;
    setCache(cacheKey);
    
    console.log('Fetched and cached current user');
    return response;
  }
  
  async updateUser(id: number, updates: Partial<User>): Promise<ApiResponse<User>> {
    const response = await this.client.put(`/users/${id}`, updates);
    
    // Update cache with new user data
    if (userCache.currentUser && userCache.currentUser.id === id) {
      userCache.currentUser = { ...userCache.currentUser, ...response.data };
      setCache('currentUser');
      console.log('Updated cached user data');
    }
    
    return response;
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
    const cacheKey = 'categories';
    
    // Check cache first
    if (isCacheValid(cacheKey) && userCache.categories) {
      console.log('Using cached categories');
      return Promise.resolve({ data: userCache.categories } as ApiResponse<string[]>);
    }
    
    const response = await this.client.get('/knowledge/categories');
    
    // Cache the categories
    userCache.categories = response.data;
    setCache(cacheKey);
    
    console.log('Fetched and cached categories');
    return response;
  }

  // Cache management methods
  clearUserCache(): void {
    clearUserCache();
  }

  getCacheInfo(): { currentUser: boolean; categories: boolean; expiryCount: number } {
    return {
      currentUser: !!userCache.currentUser,
      categories: !!userCache.categories,
      expiryCount: Object.keys(userCache.cacheExpiry).length
    };
  }
}

export default new ApiService();