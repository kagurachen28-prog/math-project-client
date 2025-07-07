import { renderHook, act } from '@testing-library/react';
import { useProgressTracking } from '../../hooks/useProgressTracking';

// Mock fetch globally
global.fetch = jest.fn();

describe('useProgressTracking', () => {
  const mockAuthToken = 'test-auth-token';

  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem('authToken', mockAuthToken);
    fetch.mockClear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('recordProblemAttempt', () => {
    it('should successfully record a problem attempt', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordProblemAttempt('prob_001', 'x = 5', true, 120);
      });

      expect(success).toBe(true);
      expect(fetch).toHaveBeenCalledWith('/api/user-progress/problems/attempt', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          problemId: 'prob_001',
          answer: 'x = 5',
          isCorrect: true,
          timeSpentSeconds: 120
        })
      });
    });

    it('should return false when API call fails', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordProblemAttempt('prob_001', 'x = 5', false, 60);
      });

      expect(success).toBe(false);
    });

    it('should handle network errors gracefully', async () => {
      fetch.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordProblemAttempt('prob_001', 'x = 5', true, 90);
      });

      expect(success).toBe(false);
    });
  });

  describe('updateKnowledgeProgress', () => {
    it('should successfully update knowledge progress', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.updateKnowledgeProgress(
          'kp_001',
          'completed',
          100,
          30,
          'Mastered the concept'
        );
      });

      expect(success).toBe(true);
      expect(fetch).toHaveBeenCalledWith('/api/user-progress/knowledge/progress', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          knowledgePointId: 'kp_001',
          status: 'completed',
          progressPercentage: 100,
          timeSpentMinutes: 30,
          notes: 'Mastered the concept'
        })
      });
    });

    it('should handle partial updates', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.updateKnowledgeProgress(
          'kp_002',
          'in_progress',
          50,
          15,
          null
        );
      });

      expect(success).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: expect.stringContaining('"progressPercentage":50')
        })
      );
    });

    it('should return false on API error', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 401
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.updateKnowledgeProgress('kp_001', 'completed', 100, 20);
      });

      expect(success).toBe(false);
    });
  });

  describe('recordExamAttempt', () => {
    const mockExamData = {
      examId: 'exam_001',
      score: 85,
      totalQuestions: 20,
      correctAnswers: 17,
      timeSpentMinutes: 75,
      answers: [
        { questionId: 'q1', answer: 'A', isCorrect: true },
        { questionId: 'q2', answer: 'B', isCorrect: false }
      ]
    };

    it('should successfully record an exam attempt', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, attemptId: 'attempt_123' })
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordExamAttempt(mockExamData);
      });

      expect(success).toBe(true);
      expect(fetch).toHaveBeenCalledWith('/api/user-progress/exams/attempt', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(mockExamData)
      });
    });

    it('should handle exam recording failure', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request'
      });

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordExamAttempt(mockExamData);
      });

      expect(success).toBe(false);
    });

    it('should handle network errors during exam recording', async () => {
      fetch.mockRejectedValueOnce(new Error('Connection timeout'));

      const { result } = renderHook(() => useProgressTracking());

      let success;
      await act(async () => {
        success = await result.current.recordExamAttempt(mockExamData);
      });

      expect(success).toBe(false);
    });
  });

  describe('Authorization handling', () => {
    it('should use auth token from localStorage', async () => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

      const { result } = renderHook(() => useProgressTracking());

      await act(async () => {
        await result.current.recordProblemAttempt('prob_001', 'answer', true, 60);
      });

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockAuthToken}`
          })
        })
      );
    });

    it('should handle missing auth token', async () => {
      localStorage.removeItem('authToken');
      
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true })
      });

      const { result } = renderHook(() => useProgressTracking());

      await act(async () => {
        await result.current.recordProblemAttempt('prob_001', 'answer', true, 60);
      });

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer null'
          })
        })
      );
    });
  });

  describe('Hook stability', () => {
    it('should maintain stable function references', () => {
      const { result, rerender } = renderHook(() => useProgressTracking());

      const firstRender = {
        recordProblemAttempt: result.current.recordProblemAttempt,
        updateKnowledgeProgress: result.current.updateKnowledgeProgress,
        recordExamAttempt: result.current.recordExamAttempt
      };

      rerender();

      expect(result.current.recordProblemAttempt).toBe(firstRender.recordProblemAttempt);
      expect(result.current.updateKnowledgeProgress).toBe(firstRender.updateKnowledgeProgress);
      expect(result.current.recordExamAttempt).toBe(firstRender.recordExamAttempt);
    });
  });
});