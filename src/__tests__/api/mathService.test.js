import apiClient from '../../utils/apiClient';
import {
  getCompetitionList,
  getCompetitionDetail,
  getPapersList,
  getPaperDetail,
  clearCache,
  getApiCache
} from '../../api/mathService';

// Mock apiClient
jest.mock('../../utils/apiClient');

// Mock console methods
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

describe('mathService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
    clearCache();
  });

  afterEach(() => {
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
  });

  describe('getCompetitionList', () => {
    it('should get competition list with default language', async () => {
      const mockCompetitions = [
        { id: 1, name: 'Math Olympiad', abbr: 'IMO' },
        { id: 2, name: 'Physics Competition', abbr: 'IPhO' }
      ];
      apiClient.get.mockResolvedValueOnce({ data: mockCompetitions });

      const result = await getCompetitionList();

      expect(apiClient.get).toHaveBeenCalledWith('/competitions/list', {
        params: { lang: undefined }
      });
      expect(result).toEqual(mockCompetitions);
    });

    it('should get competition list with specified language', async () => {
      const mockCompetitions = [{ id: 1, name: '数学奥林匹克' }];
      apiClient.get.mockResolvedValueOnce({ data: mockCompetitions });

      const result = await getCompetitionList('zh');

      expect(apiClient.get).toHaveBeenCalledWith('/competitions/list', {
        params: { lang: 'zh' }
      });
      expect(result).toEqual(mockCompetitions);
    });

    it('should use cached data when available', async () => {
      const mockCompetitions = [{ id: 1, name: 'Test' }];
      apiClient.get.mockResolvedValueOnce({ data: mockCompetitions });

      // First call
      await getCompetitionList('en');
      expect(apiClient.get).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith('Fetched and cached competition list');

      // Second call - should use cache
      const result = await getCompetitionList('en');
      expect(apiClient.get).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith('Using cached competition list');
      expect(result).toEqual(mockCompetitions);
    });

    it('should handle errors', async () => {
      const error = new Error('Network error');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getCompetitionList()).rejects.toThrow('Network error');
      expect(console.error).toHaveBeenCalledWith('Failed to fetch competition list:', error);
    });
  });

  describe('getCompetitionDetail', () => {
    it('should get competition detail by abbreviation', async () => {
      const mockDetail = {
        id: 1,
        name: 'International Mathematical Olympiad',
        abbr: 'IMO',
        description: 'Premier competition'
      };
      apiClient.get.mockResolvedValueOnce({ data: mockDetail });

      const result = await getCompetitionDetail('IMO');

      expect(apiClient.get).toHaveBeenCalledWith('/competitions/detail', {
        params: { abbr: 'IMO' }
      });
      expect(result).toEqual(mockDetail);
    });

    it('should use cached competition detail', async () => {
      const mockDetail = { id: 1, abbr: 'IMO' };
      apiClient.get.mockResolvedValueOnce({ data: mockDetail });

      // First call
      await getCompetitionDetail('IMO');
      expect(console.log).toHaveBeenCalledWith('Fetched and cached competition data');

      // Second call - should use cache
      const result = await getCompetitionDetail('IMO');
      expect(apiClient.get).toHaveBeenCalledTimes(1);
      expect(console.log).toHaveBeenCalledWith('Using cached competition data');
      expect(result).toEqual(mockDetail);
    });

    it('should handle errors', async () => {
      const error = new Error('Competition not found');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getCompetitionDetail('INVALID')).rejects.toThrow('Competition not found');
      expect(console.error).toHaveBeenCalledWith('Failed to fetch competition data:', error);
    });
  });

  describe('getPapersList', () => {
    it('should get papers list by year and competition', async () => {
      const mockPapers = [
        { id: 1, title: 'Paper 1', year: 2023 },
        { id: 2, title: 'Paper 2', year: 2023 }
      ];
      apiClient.get.mockResolvedValueOnce({ data: mockPapers });

      const result = await getPapersList(2023, 1);

      expect(apiClient.get).toHaveBeenCalledWith('/papers/list', {
        params: { year: 2023, competitionId: 1 }
      });
      expect(result).toEqual(mockPapers);
    });

    it('should get papers list by year only', async () => {
      const mockPapers = [{ id: 1, title: 'Paper 1' }];
      apiClient.get.mockResolvedValueOnce({ data: mockPapers });

      const result = await getPapersList(2023);

      expect(apiClient.get).toHaveBeenCalledWith('/papers/list', {
        params: { year: 2023, competitionId: undefined }
      });
      expect(result).toEqual(mockPapers);
    });

    it('should handle errors', async () => {
      const error = new Error('Failed to fetch');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getPapersList(2023)).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getPaperDetail', () => {
    it('should get paper detail by ID', async () => {
      const mockPaper = {
        id: 123,
        title: 'IMO 2023 Paper 1',
        questions: [
          { id: 1, content: 'Question 1' },
          { id: 2, content: 'Question 2' }
        ]
      };
      apiClient.get.mockResolvedValueOnce({ data: mockPaper });

      const result = await getPaperDetail(123);

      expect(apiClient.get).toHaveBeenCalledWith('/papers/detail', {
        params: { paperId: 123 }
      });
      expect(result).toEqual(mockPaper);
    });

    it('should handle errors', async () => {
      const error = new Error('Paper not found');
      apiClient.get.mockRejectedValueOnce(error);

      await expect(getPaperDetail(999)).rejects.toThrow('Paper not found');
    });
  });

  describe('clearCache', () => {
    it('should clear specific cache entry', async () => {
      const mockCompetitions = [{ id: 1 }];
      apiClient.get.mockResolvedValue({ data: mockCompetitions });

      // First call - populate cache
      await getCompetitionList('en');
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Clear specific cache
      clearCache('competitionList_en');

      // Second call - should hit API again
      await getCompetitionList('en');
      expect(apiClient.get).toHaveBeenCalledTimes(2);
    });

    it('should clear all cache when no key provided', async () => {
      const mockData = { data: [{ id: 1 }] };
      apiClient.get.mockResolvedValue(mockData);

      // Populate multiple caches
      await getCompetitionList('en');
      await getPapersList(2023);
      expect(apiClient.get).toHaveBeenCalledTimes(2);

      // Clear all cache
      clearCache();

      // Should hit API again for both
      await getCompetitionList('en');
      await getPapersList(2023);
      expect(apiClient.get).toHaveBeenCalledTimes(4);
    });
  });

  describe('getApiCache', () => {
    it('should return current cache state', async () => {
      const mockCompetitions = [{ id: 1, name: 'Test Competition' }];
      apiClient.get.mockResolvedValueOnce({ data: mockCompetitions });

      // Populate cache
      await getCompetitionList('en');

      const cache = getApiCache();
      expect(cache.competitionList_en).toEqual(mockCompetitions);
      expect(cache.cacheExpiry.competitionList_en).toBeDefined();
      expect(cache.cacheExpiry.competitionList_en).toBeGreaterThan(Date.now());
    });

    it('should return empty cache initially', () => {
      const cache = getApiCache();
      // The cache might have empty arrays for some keys after clearCache()
      expect(cache.competitionList_en === undefined || cache.competitionList_en === null || (Array.isArray(cache.competitionList_en) && cache.competitionList_en.length === 0)).toBe(true);
      expect(cache.competitions).toEqual({});
      expect(cache.cacheExpiry).toBeDefined();
    });
  });

  describe('cache expiry', () => {
    it('should refetch when cache expires', async () => {
      jest.useFakeTimers();
      
      const mockCompetitions = [{ id: 1 }];
      apiClient.get.mockResolvedValue({ data: mockCompetitions });

      // First call
      const promise1 = getCompetitionList('en');
      jest.runAllTimers(); // Run all timers including debounce
      await promise1;
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Advance time by 14 minutes (cache still valid - expires at 15 minutes)
      jest.advanceTimersByTime(14 * 60 * 1000);
      const promise2 = getCompetitionList('en');
      jest.runAllTimers();
      await promise2;
      expect(apiClient.get).toHaveBeenCalledTimes(1);

      // Advance time by 2 more minutes (total 16 minutes - cache expired)
      jest.advanceTimersByTime(2 * 60 * 1000);
      const promise3 = getCompetitionList('en');
      jest.runAllTimers();
      await promise3;
      expect(apiClient.get).toHaveBeenCalledTimes(2);

      jest.useRealTimers();
    }, 10000);
  });
});