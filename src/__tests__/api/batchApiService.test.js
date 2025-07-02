import apiClient from '../../utils/apiClient';
import {
  batchGetCompetitions,
  batchGetPapers,
  batchGetKnowledgeStatus,
  getCompetitionBatched,
  getPaperBatched,
  getKnowledgeStatusBatched,
  clearBatchQueues,
  getBatchQueueStats
} from '../../api/batchApiService';

// Mock apiClient
jest.mock('../../utils/apiClient');

// Mock console methods
const originalConsoleError = console.error;

describe('batchApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    console.error = jest.fn();
    clearBatchQueues();
  });

  afterEach(() => {
    jest.useRealTimers();
    console.error = originalConsoleError;
    clearBatchQueues();
  });

  describe('Direct batch API functions', () => {
    describe('batchGetCompetitions', () => {
      it('should fetch multiple competitions successfully', async () => {
        const mockCompetitions = [
          { id: 1, name: 'Math Olympiad' },
          { id: 2, name: 'Physics Competition' }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockCompetitions });

        const result = await batchGetCompetitions([1, 2]);

        expect(apiClient.post).toHaveBeenCalledWith('/competitions/batch', {
          ids: [1, 2]
        });
        expect(result).toEqual(mockCompetitions);
      });

      it('should remove duplicate IDs', async () => {
        const mockCompetitions = [
          { id: 1, name: 'Math Olympiad' },
          { id: 2, name: 'Physics Competition' }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockCompetitions });

        const result = await batchGetCompetitions([1, 2, 1, 2, 1]);

        expect(apiClient.post).toHaveBeenCalledWith('/competitions/batch', {
          ids: [1, 2]
        });
        expect(result).toEqual(mockCompetitions);
      });

      it('should handle errors', async () => {
        const error = new Error('API Error');
        apiClient.post.mockRejectedValueOnce(error);

        await expect(batchGetCompetitions([1, 2])).rejects.toThrow('API Error');
        expect(console.error).toHaveBeenCalledWith('Batch get competitions failed:', error);
      });
    });

    describe('batchGetPapers', () => {
      it('should fetch multiple papers successfully', async () => {
        const mockPapers = [
          { id: 1, title: 'Paper 1' },
          { id: 2, title: 'Paper 2' }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockPapers });

        const result = await batchGetPapers([1, 2]);

        expect(apiClient.post).toHaveBeenCalledWith('/past-papers/batch', {
          ids: [1, 2]
        });
        expect(result).toEqual(mockPapers);
      });

      it('should remove duplicate IDs', async () => {
        const mockPapers = [{ id: 3, title: 'Paper 3' }];
        apiClient.post.mockResolvedValueOnce({ data: mockPapers });

        const result = await batchGetPapers([3, 3, 3]);

        expect(apiClient.post).toHaveBeenCalledWith('/past-papers/batch', {
          ids: [3]
        });
        expect(result).toEqual(mockPapers);
      });

      it('should handle errors', async () => {
        const error = new Error('API Error');
        apiClient.post.mockRejectedValueOnce(error);

        await expect(batchGetPapers([1])).rejects.toThrow('API Error');
        expect(console.error).toHaveBeenCalledWith('Batch get papers failed:', error);
      });
    });

    describe('batchGetKnowledgeStatus', () => {
      it('should fetch knowledge status successfully', async () => {
        const mockStatuses = [
          { id: 1, read: true },
          { id: 2, read: false }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockStatuses });

        const result = await batchGetKnowledgeStatus([1, 2]);

        expect(apiClient.post).toHaveBeenCalledWith('/knowledge/batch-status', {
          ids: [1, 2]
        });
        expect(result).toEqual(mockStatuses);
      });

      it('should handle errors', async () => {
        const error = new Error('API Error');
        apiClient.post.mockRejectedValueOnce(error);

        await expect(batchGetKnowledgeStatus([1])).rejects.toThrow('API Error');
        expect(console.error).toHaveBeenCalledWith('Batch get knowledge status failed:', error);
      });
    });
  });

  describe('Batched request functions', () => {
    describe('getCompetitionBatched', () => {
      it('should batch multiple requests', async () => {
        const mockCompetitions = [
          { id: 1, name: 'Math Olympiad' },
          { id: 2, name: 'Physics Competition' },
          { id: 3, name: 'Chemistry Competition' }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockCompetitions });

        // Create multiple concurrent requests
        const promises = [
          getCompetitionBatched(1),
          getCompetitionBatched(2),
          getCompetitionBatched(3)
        ];

        // Fast-forward timers to trigger batch processing
        jest.advanceTimersByTime(50);

        const results = await Promise.all(promises);

        // Should have made only one API call with all IDs
        expect(apiClient.post).toHaveBeenCalledTimes(1);
        expect(apiClient.post).toHaveBeenCalledWith('/competitions/batch', {
          ids: [1, 2, 3]
        });

        // Each promise should receive its corresponding result
        expect(results[0]).toEqual({ id: 1, name: 'Math Olympiad' });
        expect(results[1]).toEqual({ id: 2, name: 'Physics Competition' });
        expect(results[2]).toEqual({ id: 3, name: 'Chemistry Competition' });
      });

      it('should handle batch errors', async () => {
        const error = new Error('Batch API Error');
        apiClient.post.mockRejectedValueOnce(error);

        // Create multiple concurrent requests
        const promises = [
          getCompetitionBatched(1),
          getCompetitionBatched(2)
        ];

        // Fast-forward timers
        jest.advanceTimersByTime(50);

        // All promises should reject with the same error
        await expect(Promise.all(promises)).rejects.toThrow('Batch API Error');
      });

      it('should handle staggered requests', async () => {
        const mockBatch1 = [{ id: 1, name: 'Competition 1' }];
        const mockBatch2 = [{ id: 2, name: 'Competition 2' }];
        
        apiClient.post
          .mockResolvedValueOnce({ data: mockBatch1 })
          .mockResolvedValueOnce({ data: mockBatch2 });

        // First request
        const promise1 = getCompetitionBatched(1);
        
        // Wait for batch timeout
        jest.advanceTimersByTime(60);
        const result1 = await promise1;

        // Second request after first batch completed
        const promise2 = getCompetitionBatched(2);
        jest.advanceTimersByTime(60);
        const result2 = await promise2;

        // Should have made two separate API calls
        expect(apiClient.post).toHaveBeenCalledTimes(2);
        expect(result1).toEqual({ id: 1, name: 'Competition 1' });
        expect(result2).toEqual({ id: 2, name: 'Competition 2' });
      });
    });

    describe('getPaperBatched', () => {
      it('should batch paper requests', async () => {
        const mockPapers = [
          { id: 10, title: 'Paper 10' },
          { id: 20, title: 'Paper 20' }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockPapers });

        const promises = [
          getPaperBatched(10),
          getPaperBatched(20)
        ];

        jest.advanceTimersByTime(50);
        const results = await Promise.all(promises);

        expect(apiClient.post).toHaveBeenCalledWith('/past-papers/batch', {
          ids: [10, 20]
        });
        expect(results[0]).toEqual({ id: 10, title: 'Paper 10' });
        expect(results[1]).toEqual({ id: 20, title: 'Paper 20' });
      });
    });

    describe('getKnowledgeStatusBatched', () => {
      it('should batch knowledge status requests', async () => {
        const mockStatuses = [
          { id: 100, read: true },
          { id: 200, read: false }
        ];
        apiClient.post.mockResolvedValueOnce({ data: mockStatuses });

        const promises = [
          getKnowledgeStatusBatched(100),
          getKnowledgeStatusBatched(200)
        ];

        jest.advanceTimersByTime(50);
        const results = await Promise.all(promises);

        expect(apiClient.post).toHaveBeenCalledWith('/knowledge/batch-status', {
          ids: [100, 200]
        });
        expect(results[0]).toEqual({ id: 100, read: true });
        expect(results[1]).toEqual({ id: 200, read: false });
      });
    });
  });

  describe('Utility functions', () => {
    describe('clearBatchQueues', () => {
      it('should clear all pending batches', async () => {
        // Create some pending requests
        const promise1 = getCompetitionBatched(1);
        const promise2 = getPaperBatched(2);
        const promise3 = getKnowledgeStatusBatched(3);

        // Clear all queues
        clearBatchQueues();

        // Advance timers - no API calls should be made
        jest.advanceTimersByTime(100);

        expect(apiClient.post).not.toHaveBeenCalled();
      });
    });

    describe('getBatchQueueStats', () => {
      it('should return empty stats initially', () => {
        const stats = getBatchQueueStats();
        expect(stats).toEqual({});
      });

      it('should return current queue stats', () => {
        // Create some pending requests
        getCompetitionBatched(1);
        getCompetitionBatched(2);
        getPaperBatched(10);

        const stats = getBatchQueueStats();
        
        expect(stats.competitions).toEqual({
          itemsCount: 2,
          promisesCount: 2,
          hasPendingTimeout: true
        });
        
        expect(stats.papers).toEqual({
          itemsCount: 1,
          promisesCount: 1,
          hasPendingTimeout: true
        });
        
        expect(stats.knowledgeStatus).toBeUndefined();
      });

      it('should update stats after batch processing', async () => {
        apiClient.post.mockResolvedValue({ data: [] });

        // Create and process a batch
        const promise = getCompetitionBatched(1);
        jest.advanceTimersByTime(50);
        await promise;

        const stats = getBatchQueueStats();
        expect(stats.competitions).toEqual({
          itemsCount: 0,
          promisesCount: 0,
          hasPendingTimeout: false
        });
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle non-array responses', async () => {
      // Mock a response that's not an array
      const mockResponse = { id: 1, name: 'Single Competition' };
      apiClient.post.mockResolvedValueOnce({ data: mockResponse });

      const promises = [
        getCompetitionBatched(1),
        getCompetitionBatched(2)
      ];

      jest.advanceTimersByTime(50);
      const results = await Promise.all(promises);

      // When response is not an array, each promise gets the same response
      expect(results[0]).toEqual(mockResponse);
      expect(results[1]).toEqual(mockResponse);
    });

    it('should handle empty batch', async () => {
      const mockResponse = [];
      apiClient.post.mockResolvedValueOnce({ data: mockResponse });

      const promise = getCompetitionBatched(1);
      jest.advanceTimersByTime(50);
      const result = await promise;

      expect(result).toBeUndefined();
    });

    it('should handle rapid successive calls', async () => {
      const mockCompetitions = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `Competition ${i + 1}`
      }));
      apiClient.post.mockResolvedValueOnce({ data: mockCompetitions });

      // Create 10 rapid requests
      const promises = mockCompetitions.map(comp => getCompetitionBatched(comp.id));

      // All should be batched together
      jest.advanceTimersByTime(50);
      const results = await Promise.all(promises);

      expect(apiClient.post).toHaveBeenCalledTimes(1);
      expect(apiClient.post).toHaveBeenCalledWith('/competitions/batch', {
        ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      });

      results.forEach((result, index) => {
        expect(result).toEqual(mockCompetitions[index]);
      });
    });

    it('should handle multiple batch types concurrently', async () => {
      const mockCompetitions = [{ id: 1, name: 'Competition' }];
      const mockPapers = [{ id: 2, title: 'Paper' }];
      const mockStatuses = [{ id: 3, read: true }];

      apiClient.post
        .mockResolvedValueOnce({ data: mockCompetitions })
        .mockResolvedValueOnce({ data: mockPapers })
        .mockResolvedValueOnce({ data: mockStatuses });

      // Create requests of different types
      const promises = [
        getCompetitionBatched(1),
        getPaperBatched(2),
        getKnowledgeStatusBatched(3)
      ];

      jest.advanceTimersByTime(50);
      const results = await Promise.all(promises);

      // Should make 3 separate API calls (one per type)
      expect(apiClient.post).toHaveBeenCalledTimes(3);
      expect(results[0]).toEqual({ id: 1, name: 'Competition' });
      expect(results[1]).toEqual({ id: 2, title: 'Paper' });
      expect(results[2]).toEqual({ id: 3, read: true });
    });
  });
});