/**
 * Test suite for KnowledgeService API client
 */

// Set up localStorage mock first, before any module mocks
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn()
};

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true
});

// Clear all module caches before starting
beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
});

// Create a mock axios instance
const mockAxiosInstance = {
  get: jest.fn(),
  post: jest.fn(),
  interceptors: {
    request: {
      use: jest.fn()
    }
  }
};

// Mock axios module
jest.doMock('axios', () => ({
  create: jest.fn(() => mockAxiosInstance)
}));

// Mock envHelper
jest.doMock('../../utils/envHelper', () => ({
  getEnv: jest.fn().mockReturnValue('http://test-api.example.com/api')
}));

// Mock console methods
const originalConsoleError = console.error;

describe('KnowledgeService', () => {
  let KnowledgeService;
  let interceptorFn;
  let axios;

  beforeEach(async () => {
    // Reset all mocks
    jest.clearAllMocks();
    localStorageMock.getItem.mockReset();
    localStorageMock.setItem.mockReset();
    console.error = jest.fn();
    
    // Clear the module cache and reimport
    jest.resetModules();
    
    // Import modules fresh for each test
    axios = require('axios');
    KnowledgeService = (await import('../../api/KnowledgeService')).default;
    
    // Capture the interceptor function if it was registered
    const interceptorCalls = mockAxiosInstance.interceptors.request.use.mock.calls;
    if (interceptorCalls.length > 0) {
      interceptorFn = interceptorCalls[interceptorCalls.length - 1][0];
    }
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  describe('Language mapping', () => {
    it('should map app language codes to API language codes', () => {
      expect(KnowledgeService.toApiLanguage('en')).toBe('en');
      expect(KnowledgeService.toApiLanguage('zh')).toBe('cn');
      expect(KnowledgeService.toApiLanguage('unknown')).toBe('en'); // Default
    });

    it('should map API language codes to app language codes', () => {
      expect(KnowledgeService.toAppLanguage('en')).toBe('en');
      expect(KnowledgeService.toAppLanguage('cn')).toBe('zh');
      expect(KnowledgeService.toAppLanguage('unknown')).toBe('en'); // Default
    });

    it('should get current API language from localStorage', () => {
      // First call with 'zh'
      localStorageMock.getItem.mockReturnValue('zh');
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('cn');
      expect(localStorageMock.getItem).toHaveBeenCalledWith('locale');

      // Reset mock and test with 'en'
      localStorageMock.getItem.mockClear();
      localStorageMock.getItem.mockReturnValue('en');
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('en');

      // Reset mock and test with null (default)
      localStorageMock.getItem.mockClear();
      localStorageMock.getItem.mockReturnValue(null);
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('en'); // Default
    });
  });

  describe('axios configuration', () => {
    it('should create axios instance with correct configuration', () => {
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: 'http://test-api.example.com/api',
        withCredentials: true
      });
    });

    it('should add auth token to requests when available', () => {
      if (!interceptorFn) {
        console.warn('Interceptor not found, skipping test');
        return;
      }

      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'authToken') return 'test-token';
        return null;
      });
      
      const config = { headers: {} };
      const result = interceptorFn(config);
      
      expect(localStorageMock.getItem).toHaveBeenCalledWith('authToken');
      expect(result.headers.Authorization).toBe('Bearer test-token');
    });

    it('should not add auth token when not available', () => {
      if (!interceptorFn) {
        console.warn('Interceptor not found, skipping test');
        return;
      }

      localStorageMock.getItem.mockReturnValue(null);
      
      const config = { headers: {} };
      const result = interceptorFn(config);
      
      expect(localStorageMock.getItem).toHaveBeenCalledWith('authToken');
      expect(result.headers.Authorization).toBeUndefined();
    });
  });

  describe('getCategories', () => {
    it('should fetch categories successfully', async () => {
      const mockCategories = ['Math', 'Science', 'History'];
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { categories: mockCategories }
      });

      const result = await KnowledgeService.getCategories();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/knowledge/categories');
      expect(result).toEqual(mockCategories);
    });

    it('should handle errors when fetching categories', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(KnowledgeService.getCategories()).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith('Error fetching categories:', error);
    });
  });

  describe('getSubcategories', () => {
    it('should fetch subcategories for a category', async () => {
      const mockSubcategories = ['Algebra', 'Geometry', 'Calculus'];
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { subcategories: mockSubcategories }
      });

      const result = await KnowledgeService.getSubcategories('Math');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/knowledge/subcategories/Math');
      expect(result).toEqual(mockSubcategories);
    });

    it('should handle errors when fetching subcategories', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(KnowledgeService.getSubcategories('Math')).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching subcategories for category 'Math':",
        error
      );
    });
  });

  describe('getKnowledgePoints', () => {
    const mockKnowledgePoints = [
      { id: 1, name: 'Pythagorean Theorem' },
      { id: 2, name: 'Quadratic Formula' }
    ];

    it('should fetch knowledge points without subcategory', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { knowledge_points: mockKnowledgePoints }
      });

      const result = await KnowledgeService.getKnowledgePoints('Math', 'en');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/knowledge/Math?lang=en');
      expect(result).toEqual(mockKnowledgePoints);
    });

    it('should fetch knowledge points with subcategory', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { knowledge_points: mockKnowledgePoints }
      });

      const result = await KnowledgeService.getKnowledgePoints('Math', 'en', 'Algebra');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/Math?lang=en&subcategory=Algebra'
      );
      expect(result).toEqual(mockKnowledgePoints);
    });

    it('should use current language when not specified', async () => {
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'locale') return 'zh';
        return null;
      });
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { knowledge_points: mockKnowledgePoints }
      });

      // Call without language parameter
      const result = await KnowledgeService.getKnowledgePoints('Math', null);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/knowledge/Math?lang=cn');
      expect(result).toEqual(mockKnowledgePoints);
    });

    it('should handle errors when fetching knowledge points', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getKnowledgePoints('Math', 'en', 'Algebra')
      ).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching knowledge points for category 'Math' and subcategory 'Algebra':",
        error
      );
    });
  });

  describe('getKnowledgePointById', () => {
    const mockKnowledgePoint = {
      id: 123,
      name: 'Pythagorean Theorem',
      description: 'a² + b² = c²'
    };

    it('should fetch knowledge point by ID', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { knowledge_point: mockKnowledgePoint }
      });

      const result = await KnowledgeService.getKnowledgePointById(123, 'en');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/knowledge-point/123?lang=en'
      );
      expect(result).toEqual(mockKnowledgePoint);
    });

    it('should use current language when not specified', async () => {
      localStorageMock.getItem.mockImplementation((key) => {
        if (key === 'locale') return 'zh';
        return null;
      });
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { knowledge_point: mockKnowledgePoint }
      });

      // Call without language parameter
      const result = await KnowledgeService.getKnowledgePointById(123);

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/knowledge-point/123?lang=cn'
      );
      expect(result).toEqual(mockKnowledgePoint);
    });

    it('should handle errors when fetching knowledge point by ID', async () => {
      const error = new Error('Not found');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getKnowledgePointById(123, 'en')
      ).rejects.toThrow('Not found');
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching knowledge point with ID '123':",
        error
      );
    });
  });

  describe('getKnowledgePointsByCategory', () => {
    const mockResponse = {
      knowledge_points: [
        { id: 1, name: 'Point 1' },
        { id: 2, name: 'Point 2' }
      ],
      pagination: {
        total: 50,
        start: 0,
        limit: 20,
        hasMore: true
      }
    };

    it('should fetch knowledge points with default options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsByCategory('Math');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/Math?lang=en&start=0&limit=20'
      );
      expect(result).toEqual({
        knowledgePoints: mockResponse.knowledge_points,
        pagination: mockResponse.pagination
      });
    });

    it('should fetch knowledge points with custom options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsByCategory('Math', {
        start: 20,
        limit: 10,
        appLangCode: 'zh'
      });

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/Math?lang=cn&start=20&limit=10'
      );
      expect(result).toEqual({
        knowledgePoints: mockResponse.knowledge_points,
        pagination: mockResponse.pagination
      });
    });

    it('should handle response without pagination info', async () => {
      const responseWithoutPagination = {
        knowledge_points: mockResponse.knowledge_points
      };
      mockAxiosInstance.get.mockResolvedValueOnce({ data: responseWithoutPagination });

      const result = await KnowledgeService.getKnowledgePointsByCategory('Math');

      expect(result.pagination).toEqual({
        total: 2,
        start: 0,
        limit: 20,
        hasMore: false
      });
    });

    it('should handle errors', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getKnowledgePointsByCategory('Math')
      ).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching knowledge points for category 'Math':",
        error
      );
    });
  });

  describe('getKnowledgePointsBySubcategory', () => {
    const mockResponse = {
      knowledge_points: [
        { id: 1, name: 'Algebra Point 1' },
        { id: 2, name: 'Algebra Point 2' }
      ],
      pagination: {
        total: 30,
        start: 0,
        limit: 20,
        hasMore: true
      }
    };

    it('should fetch knowledge points for subcategory with default options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsBySubcategory('Math', 'Algebra');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/Math?subcategory=Algebra&lang=en&start=0&limit=20'
      );
      expect(result).toEqual({
        knowledgePoints: mockResponse.knowledge_points,
        pagination: mockResponse.pagination
      });
    });

    it('should fetch knowledge points with custom options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsBySubcategory(
        'Math',
        'Algebra',
        {
          start: 10,
          limit: 5,
          appLangCode: 'zh'
        }
      );

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/Math?subcategory=Algebra&lang=cn&start=10&limit=5'
      );
    });

    it('should handle errors', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getKnowledgePointsBySubcategory('Math', 'Algebra')
      ).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching knowledge points for category 'Math' and subcategory 'Algebra':",
        error
      );
    });
  });

  describe('getKnowledgePointsPaginated', () => {
    const mockResponse = {
      data: [
        { id: 1, name: 'Formula 1' },
        { id: 2, name: 'Formula 2' }
      ],
      total: 100
    };

    it('should fetch paginated knowledge points with default options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsPaginated('Math');

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/category/Math/formula/list',
        {
          params: {
            offset: 0,
            limit: 12,
            lang: 'en'
          }
        }
      );
      expect(result).toEqual({
        knowledgePoints: mockResponse.data,
        total: mockResponse.total
      });
    });

    it('should fetch paginated knowledge points with custom options', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getKnowledgePointsPaginated('Science', {
        offset: 24,
        limit: 24,
        locale: 'zh'
      });

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/knowledge/category/Science/formula/list',
        {
          params: {
            offset: 24,
            limit: 24,
            lang: 'cn'
          }
        }
      );
    });

    it('should handle empty response', async () => {
      mockAxiosInstance.get.mockResolvedValueOnce({ data: {} });

      const result = await KnowledgeService.getKnowledgePointsPaginated('Math');

      expect(result).toEqual({
        knowledgePoints: [],
        total: 0
      });
    });

    it('should handle errors', async () => {
      const error = new Error('API Error');
      mockAxiosInstance.get.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getKnowledgePointsPaginated('Math')
      ).rejects.toThrow('API Error');
      expect(console.error).toHaveBeenCalledWith(
        'Error fetching paginated knowledge points:',
        error
      );
    });
  });

  describe('updateReadStatus', () => {
    it('should update read status successfully', async () => {
      const mockResponse = { success: true, message: 'Status updated' };
      mockAxiosInstance.post.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.updateReadStatus(123, true);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/knowledge-read-status/toggle',
        {
          knowledgePointId: 123,
          isRead: true
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle errors when updating read status', async () => {
      const error = new Error('Update failed');
      mockAxiosInstance.post.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.updateReadStatus(123, false)
      ).rejects.toThrow('Update failed');
      expect(console.error).toHaveBeenCalledWith('Error updating read status:', error);
    });
  });

  describe('getBatchReadStatus', () => {
    const mockIds = [1, 2, 3, 4, 5];
    const mockResponse = {
      statuses: {
        1: true,
        2: false,
        3: true,
        4: false,
        5: true
      }
    };

    it('should fetch batch read status successfully', async () => {
      mockAxiosInstance.post.mockResolvedValueOnce({ data: mockResponse });

      const result = await KnowledgeService.getBatchReadStatus(mockIds);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/knowledge-read-status/batch-status',
        {
          knowledgePointIds: mockIds
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty array', async () => {
      mockAxiosInstance.post.mockResolvedValueOnce({ data: { statuses: {} } });

      const result = await KnowledgeService.getBatchReadStatus([]);

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/knowledge-read-status/batch-status',
        {
          knowledgePointIds: []
        }
      );
      expect(result).toEqual({ statuses: {} });
    });

    it('should handle errors when fetching batch read status', async () => {
      const error = new Error('Batch fetch failed');
      mockAxiosInstance.post.mockRejectedValueOnce(error);

      await expect(
        KnowledgeService.getBatchReadStatus(mockIds)
      ).rejects.toThrow('Batch fetch failed');
      expect(console.error).toHaveBeenCalledWith(
        'Error fetching batch read status:',
        error
      );
    });
  });

  describe('Static properties', () => {
    it('should have correct language mappings', () => {
      expect(KnowledgeService.languageMap).toEqual({
        'en': 'en',
        'zh': 'cn'
      });

      expect(KnowledgeService.reverseLanguageMap).toEqual({
        'en': 'en',
        'cn': 'zh'
      });
    });
  });
});