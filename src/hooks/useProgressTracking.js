import { useCallback } from 'react';

export const useProgressTracking = () => {
  const recordProblemAttempt = useCallback(async (problemId, answer, isCorrect, timeSpentSeconds) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/user-progress/problems/attempt', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          problemId,
          answer,
          isCorrect,
          timeSpentSeconds
        })
      });
      
      if (!response.ok) {
        console.error('Failed to record problem attempt');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error recording problem attempt:', error);
      return false;
    }
  }, []);

  const updateKnowledgeProgress = useCallback(async (knowledgePointId, status, progressPercentage, timeSpentMinutes, notes) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/user-progress/knowledge/progress', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          knowledgePointId,
          status,
          progressPercentage,
          timeSpentMinutes,
          notes
        })
      });
      
      if (!response.ok) {
        console.error('Failed to update knowledge progress');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error updating knowledge progress:', error);
      return false;
    }
  }, []);

  const recordExamAttempt = useCallback(async (examData) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/user-progress/exams/attempt', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(examData)
      });
      
      if (!response.ok) {
        console.error('Failed to record exam attempt');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error recording exam attempt:', error);
      return false;
    }
  }, []);

  return {
    recordProblemAttempt,
    updateKnowledgeProgress,
    recordExamAttempt
  };
};