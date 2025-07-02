import apiClient from '../../utils/apiClient';
import {
  getExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  addProblemsToExam,
  getExamStats,
  getCurrentUser,
  hasExamPermission,
  shareExam,
  getExamSharing,
  updateExamVisibility,
  getOfficialExams,
  getMockExams,
  getAIGeneratedExams,
  getOfficialExamById,
  getMockExamById,
  getAIGeneratedExamById,
  clearExamCache
} from '../../api/examService';


// Mock apiClient
jest.mock('../../utils/apiClient');

// Mock console methods
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

describe('examService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
    
    // Mock Date.now for consistent cache testing
    jest.spyOn(Date, 'now').mockReturnValue(1000000);
    
    // Clear exam cache before each test
    clearExamCache();
  });

  afterEach(() => {
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    Date.now.mockRestore();
  });

  describe('getExams', () => {
    const mockExams = [
      { id: '1', name: 'Test Exam 1', type: 'official' },
      { id: '2', name: 'Test Exam 2', type: 'official' }
    ];

    it('should fetch exams with default parameters', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      const result = await getExams({});

      expect(apiClient.get).toHaveBeenCalledWith('/exams', {
        params: {
          type: 'all',
          competition_id: undefined,
          year: undefined,
          language: 'en',
          user_id: undefined
        }
      });
      expect(result).toEqual(mockExams);
    });

    it('should fetch exams with specific parameters', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      const result = await getExams({
        type: 'official',
        competition_id: 'amc10',
        year: 2023,
        language: 'zh',
        user_id: 'user123'
      });

      expect(apiClient.get).toHaveBeenCalledWith('/exams', {
        params: {
          type: 'official',
          competition_id: 'amc10',
          year: 2023,
          language: 'zh',
          user_id: 'user123'
        }
      });
      expect(result).toEqual(mockExams);
    });

    it('should return cached data on subsequent calls', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      // First call
      const result1 = await getExams({ type: 'official' });
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await getExams({ type: 'official' });
      expect(apiClient.get).toHaveBeenCalledTimes(1);
      expect(result2).toEqual(result1);
      expect(console.log).toHaveBeenCalledWith('Using cached exam list for official');
    });

    it('should force refresh when forceRefresh is true', async () => {
      apiClient.get
        .mockResolvedValueOnce({ data: mockExams })
        .mockResolvedValueOnce({ data: [...mockExams, { id: '3', name: 'New Exam' }] });

      // First call
      await getExams({ type: 'official' });
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Second call with forceRefresh
      const result = await getExams({ type: 'official', forceRefresh: true });
      expect(apiClient.get).toHaveBeenCalledTimes(2);
      expect(result).toHaveLength(3);
    });

    it('should handle errors properly', async () => {
      const error = new Error('Network error');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getExams({ type: 'official' })).rejects.toThrow('Network error');
      expect(console.error).toHaveBeenCalledWith('Failed to fetch exams of type official:', error);
    });
  });

  describe('getExamById', () => {
    const mockExam = { id: '123', name: 'Test Exam', type: 'official' };

    it('should fetch exam by id and type', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      const result = await getExamById('123', 'official');

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123', {
        params: {
          type: 'official',
          language: 'en'
        }
      });
      expect(result).toEqual(mockExam);
    });

    it('should fetch exam with custom language', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      await getExamById('123', 'official', { language: 'zh' });

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123', {
        params: {
          type: 'official',
          language: 'zh'
        }
      });
    });

    it('should throw error if id or type is missing', async () => {
      await expect(getExamById()).rejects.toThrow('Exam ID and type are required');
      await expect(getExamById('123')).rejects.toThrow('Exam ID and type are required');
      await expect(getExamById(null, 'official')).rejects.toThrow('Exam ID and type are required');
    });

    it('should return cached exam on subsequent calls', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      // First call
      const result1 = await getExamById('123', 'official');
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Second call should use cache
      const result2 = await getExamById('123', 'official');
      expect(apiClient.get).toHaveBeenCalledTimes(1);
      expect(result2).toEqual(result1);
      expect(console.log).toHaveBeenCalledWith('Using cached exam details for official exam 123');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Exam not found');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getExamById('123', 'official')).rejects.toThrow('Exam not found');
      expect(console.error).toHaveBeenCalledWith('Failed to fetch official exam 123:', error);
    });
  });

  describe('createExam', () => {
    const newExam = { name: 'New Exam', type: 'mock' };
    const createdExam = { id: '456', ...newExam };

    it('should create a new exam', async () => {
      apiClient.post.mockResolvedValueOnce({ data: createdExam });

      const result = await createExam(newExam);

      expect(apiClient.post).toHaveBeenCalledWith('/exams', newExam);
      expect(result).toEqual(createdExam);
    });

    it('should throw error if exam data is missing', async () => {
      await expect(createExam()).rejects.toThrow('Exam data with type is required');
      await expect(createExam({})).rejects.toThrow('Exam data with type is required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Creation failed');
      apiClient.post.mockRejectedValueOnce(error);

      await expect(createExam(newExam)).rejects.toThrow('Creation failed');
      expect(console.error).toHaveBeenCalledWith('Failed to create mock exam:', error);
    });
  });

  describe('updateExam', () => {
    const updateData = { name: 'Updated Exam', type: 'mock' };
    const updatedExam = { id: '123', ...updateData };

    it('should update an exam', async () => {
      apiClient.put.mockResolvedValueOnce({ data: updatedExam });

      const result = await updateExam('123', updateData);

      expect(apiClient.put).toHaveBeenCalledWith('/exams/123', updateData);
      expect(result).toEqual(updatedExam);
    });

    it('should throw error if id or data is missing', async () => {
      await expect(updateExam()).rejects.toThrow('Exam ID and exam data with type are required');
      await expect(updateExam('123')).rejects.toThrow('Exam ID and exam data with type are required');
      await expect(updateExam('123', {})).rejects.toThrow('Exam ID and exam data with type are required');
      await expect(updateExam(null, updateData)).rejects.toThrow('Exam ID and exam data with type are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Update failed');
      apiClient.put.mockRejectedValueOnce(error);

      await expect(updateExam('123', updateData)).rejects.toThrow('Update failed');
      expect(console.error).toHaveBeenCalledWith('Failed to update mock exam 123:', error);
    });
  });

  describe('deleteExam', () => {
    it('should delete an exam', async () => {
      apiClient.delete.mockResolvedValueOnce({ data: { success: true } });

      const result = await deleteExam('123', 'official');

      expect(apiClient.delete).toHaveBeenCalledWith('/exams/123', {
        params: { type: 'official' }
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw error if id or type is missing', async () => {
      await expect(deleteExam()).rejects.toThrow('Exam ID and type are required');
      await expect(deleteExam('123')).rejects.toThrow('Exam ID and type are required');
      await expect(deleteExam(null, 'official')).rejects.toThrow('Exam ID and type are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Delete failed');
      apiClient.delete.mockRejectedValueOnce(error);

      await expect(deleteExam('123', 'official')).rejects.toThrow('Delete failed');
      expect(console.error).toHaveBeenCalledWith('Failed to delete official exam 123:', error);
    });
  });

  describe('addProblemsToExam', () => {
    const problems = [{ id: 'p1' }, { id: 'p2' }];
    const updatedExam = { id: '123', problems };

    it('should add problems to an exam', async () => {
      apiClient.post.mockResolvedValueOnce({ data: updatedExam });

      const result = await addProblemsToExam('123', 'official', problems);

      expect(apiClient.post).toHaveBeenCalledWith('/exams/123/problems', {
        problems,
        type: 'official'
      });
      expect(result).toEqual(updatedExam);
    });

    it('should throw error if required parameters are missing', async () => {
      await expect(addProblemsToExam()).rejects.toThrow('Exam ID, type, and problems are required');
      await expect(addProblemsToExam('123')).rejects.toThrow('Exam ID, type, and problems are required');
      await expect(addProblemsToExam('123', 'official')).rejects.toThrow('Exam ID, type, and problems are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Failed to add problems');
      apiClient.post.mockRejectedValueOnce(error);

      await expect(addProblemsToExam('123', 'official', problems)).rejects.toThrow('Failed to add problems');
      expect(console.error).toHaveBeenCalledWith('Failed to add problems to official exam 123:', error);
    });
  });

  describe('getExamStats', () => {
    const mockStats = {
      totalExams: 100,
      officialExams: 50,
      mockExams: 30,
      aiGeneratedExams: 20
    };

    it('should fetch exam statistics', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockStats });

      const result = await getExamStats({});

      expect(apiClient.get).toHaveBeenCalledWith('/exams/stats', {
        params: {
          type: undefined,
          competition_id: undefined,
          year: undefined
        }
      });
      expect(result).toEqual(mockStats);
    });

    it('should fetch statistics with filters', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockStats });

      await getExamStats({
        type: 'official',
        competition_id: 'amc10',
        year: 2023
      });

      expect(apiClient.get).toHaveBeenCalledWith('/exams/stats', {
        params: {
          type: 'official',
          competition_id: 'amc10',
          year: 2023
        }
      });
    });

    it('should handle errors properly', async () => {
      const error = new Error('Failed to fetch stats');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getExamStats({})).rejects.toThrow('Failed to fetch stats');
      expect(console.error).toHaveBeenCalledWith('Failed to fetch exam statistics:', error);
    });
  });

  describe('getCurrentUser', () => {
    const mockUser = { id: 'user123', name: 'Test User', role: 'student' };

    it('should fetch current user from API', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockUser });

      const result = await getCurrentUser();

      expect(apiClient.get).toHaveBeenCalledWith('/user/profile');
      expect(result).toEqual(mockUser);
    });

    it('should return null on error', async () => {
      apiClient.get.mockRejectedValueOnce(new Error('Auth error'));

      const result = await getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe('hasExamPermission', () => {
    const mockUser = { id: 'user123' };
    const mockAdmin = { id: 'admin123', roles: ['admin'] };
    const mockExam = {
      id: '123',
      type: 'mock',
      user_id: 'user123',
      is_public: false,
      shared_with: []
    };

    it('should return false for null exam', async () => {
      const result = await hasExamPermission(null, 'view');
      expect(result).toBe(false);
    });

    it('should return false for unauthenticated user', async () => {
      const result = await hasExamPermission(mockExam, 'view', null);
      expect(result).toBe(false);
    });

    it('should grant all permissions to admin', async () => {
      expect(await hasExamPermission(mockExam, 'view', mockAdmin)).toBe(true);
      expect(await hasExamPermission(mockExam, 'edit', mockAdmin)).toBe(true);
      expect(await hasExamPermission(mockExam, 'delete', mockAdmin)).toBe(true);
      expect(await hasExamPermission(mockExam, 'share', mockAdmin)).toBe(true);
    });

    it('should only allow viewing official exams for regular users', async () => {
      const officialExam = { ...mockExam, type: 'official' };
      
      expect(await hasExamPermission(officialExam, 'view', mockUser)).toBe(true);
      expect(await hasExamPermission(officialExam, 'edit', mockUser)).toBe(false);
      expect(await hasExamPermission(officialExam, 'delete', mockUser)).toBe(false);
      expect(await hasExamPermission(officialExam, 'share', mockUser)).toBe(false);
    });

    it('should grant all permissions to exam owner', async () => {
      expect(await hasExamPermission(mockExam, 'view', mockUser)).toBe(true);
      expect(await hasExamPermission(mockExam, 'edit', mockUser)).toBe(true);
      expect(await hasExamPermission(mockExam, 'delete', mockUser)).toBe(true);
      expect(await hasExamPermission(mockExam, 'share', mockUser)).toBe(true);
    });

    it('should allow viewing public exams', async () => {
      const publicExam = { ...mockExam, is_public: true, user_id: 'other' };
      
      expect(await hasExamPermission(publicExam, 'view', mockUser)).toBe(true);
      expect(await hasExamPermission(publicExam, 'edit', mockUser)).toBe(false);
    });

    it('should check shared permissions correctly', async () => {
      const sharedExam = {
        ...mockExam,
        created_by: 'other',
        user_id: 'other',
        shared_with: [
          { user_id: 'user123', permissions: ['edit'] }
        ]
      };
      
      expect(await hasExamPermission(sharedExam, 'view', mockUser)).toBe(true);
      expect(await hasExamPermission(sharedExam, 'edit', mockUser)).toBe(true);
      expect(await hasExamPermission(sharedExam, 'delete', mockUser)).toBe(false);
    });

    it('should handle unknown exam types', async () => {
      const unknownExam = { ...mockExam, type: 'unknown' };
      
      expect(await hasExamPermission(unknownExam, 'view', mockUser)).toBe(false);
    });
  });

  describe('shareExam', () => {
    const shareSettings = [
      { user_id: 'user1', permissions: ['view', 'edit'] },
      { user_id: 'user2', permissions: ['view'] }
    ];

    it('should share an exam', async () => {
      apiClient.post.mockResolvedValueOnce({ data: { success: true } });

      const result = await shareExam('123', 'mock', shareSettings);

      expect(apiClient.post).toHaveBeenCalledWith('/exams/123/share', {
        type: 'mock',
        share_settings: shareSettings
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw error if required parameters are missing', async () => {
      await expect(shareExam()).rejects.toThrow('Exam ID, type, and share settings are required');
      await expect(shareExam('123')).rejects.toThrow('Exam ID, type, and share settings are required');
      await expect(shareExam('123', 'mock')).rejects.toThrow('Exam ID, type, and share settings are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Share failed');
      apiClient.post.mockRejectedValueOnce(error);

      await expect(shareExam('123', 'mock', shareSettings)).rejects.toThrow('Share failed');
      expect(console.error).toHaveBeenCalledWith('Failed to share mock exam 123:', error);
    });
  });

  describe('getExamSharing', () => {
    const mockSharing = {
      shared_with: [
        { user_id: 'user1', can_edit: true },
        { user_id: 'user2', can_edit: false }
      ]
    };

    it('should get exam sharing information', async () => {
      apiClient.get.mockResolvedValueOnce({ data: mockSharing });

      const result = await getExamSharing('123', 'mock');

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123/sharing', {
        params: { type: 'mock' }
      });
      expect(result).toEqual(mockSharing);
    });

    it('should throw error if required parameters are missing', async () => {
      await expect(getExamSharing()).rejects.toThrow('Exam ID and type are required');
      await expect(getExamSharing('123')).rejects.toThrow('Exam ID and type are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Failed to fetch sharing');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getExamSharing('123', 'mock')).rejects.toThrow('Failed to fetch sharing');
      expect(console.error).toHaveBeenCalledWith('Failed to get sharing for mock exam 123:', error);
    });
  });

  describe('updateExamVisibility', () => {
    it('should update exam visibility', async () => {
      apiClient.patch.mockResolvedValueOnce({ data: { success: true } });

      const result = await updateExamVisibility('123', 'mock', true);

      expect(apiClient.patch).toHaveBeenCalledWith('/exams/123/visibility', {
        type: 'mock',
        is_public: true
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw error if required parameters are missing', async () => {
      await expect(updateExamVisibility()).rejects.toThrow('Exam ID and type are required');
      await expect(updateExamVisibility('123')).rejects.toThrow('Exam ID and type are required');
    });

    it('should handle errors properly', async () => {
      const error = new Error('Update failed');
      apiClient.patch.mockRejectedValueOnce(error);

      await expect(updateExamVisibility('123', 'mock', true)).rejects.toThrow('Update failed');
      expect(console.error).toHaveBeenCalledWith('Failed to update visibility for mock exam 123:', error);
    });
  });

  describe('Legacy compatibility methods', () => {
    beforeEach(() => {
      // Mock the main methods
      jest.spyOn(require('../../api/examService'), 'getExams');
      jest.spyOn(require('../../api/examService'), 'getExamById');
    });

    it('getOfficialExams should call getExams with type official', async () => {
      const mockExams = [{ id: '1', type: 'official' }];
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      const result = await getOfficialExams({ year: 2023 });

      expect(apiClient.get).toHaveBeenCalledWith('/exams', {
        params: {
          type: 'official',
          year: 2023,
          competition_id: undefined,
          language: 'en',
          user_id: undefined
        }
      });
      expect(result).toEqual(mockExams);
    });

    it('getMockExams should call getExams with type mock', async () => {
      const mockExams = [{ id: '1', type: 'mock' }];
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      await getMockExams({ competition_id: 'amc10' });

      expect(apiClient.get).toHaveBeenCalledWith('/exams', {
        params: {
          type: 'mock',
          competition_id: 'amc10',
          year: undefined,
          language: 'en',
          user_id: undefined
        }
      });
    });

    it('getAIGeneratedExams should call getExams with type ai_generated', async () => {
      const mockExams = [{ id: '1', type: 'ai_generated' }];
      apiClient.get.mockResolvedValueOnce({ data: mockExams });

      await getAIGeneratedExams({});

      expect(apiClient.get).toHaveBeenCalledWith('/exams', {
        params: {
          type: 'ai_generated',
          competition_id: undefined,
          year: undefined,
          language: 'en',
          user_id: undefined
        }
      });
    });

    it('getOfficialExamById should call getExamById with type official', async () => {
      const mockExam = { id: '123', type: 'official' };
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      await getOfficialExamById('123', { language: 'zh' });

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123', {
        params: {
          type: 'official',
          language: 'zh'
        }
      });
    });

    it('getMockExamById should call getExamById with type mock', async () => {
      const mockExam = { id: '123', type: 'mock' };
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      await getMockExamById('123');

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123', {
        params: {
          type: 'mock',
          language: 'en'
        }
      });
    });

    it('getAIGeneratedExamById should call getExamById with type ai_generated', async () => {
      const mockExam = { id: '123', type: 'ai_generated' };
      apiClient.get.mockResolvedValueOnce({ data: mockExam });

      await getAIGeneratedExamById('123');

      expect(apiClient.get).toHaveBeenCalledWith('/exams/123', {
        params: {
          type: 'ai_generated',
          language: 'en'
        }
      });
    });
  });
});