import * as selectors from '../../redux/selectors/knowledgeProgressSelectors';

describe('knowledgeProgressSelectors', () => {
  // Sample state for testing
  const mockState = {
    knowledgeProgress: {
      items: [
        { knowledge_point_id: 'kp_001', status: 'completed', proficiency_level: 4 },
        { knowledge_point_id: 'kp_002', status: 'in_progress', proficiency_level: 2 },
        { knowledge_point_id: 'kp_003', status: 'not_started', proficiency_level: 0 },
        { knowledge_point_id: 'kp_004', status: 'completed', proficiency_level: 2 },
        { knowledge_point_id: 'kp_005', status: 'completed', proficiency_level: 5 }
      ],
      statistics: {
        total: { completed: 3, in_progress: 1, not_started: 1, total: 5 },
        by_category: {
          algebra: { completed: 2, in_progress: 0, not_started: 1, total: 3 },
          geometry: { completed: 1, in_progress: 1, not_started: 0, total: 2 }
        }
      },
      status: 'succeeded',
      error: null,
      lastUpdated: '2025-01-07T10:00:00.000Z'
    }
  };

  describe('basic selectors', () => {
    it('selectKnowledgeProgress should return the entire knowledge progress state', () => {
      expect(selectors.selectKnowledgeProgress(mockState)).toEqual(mockState.knowledgeProgress);
    });

    it('selectKnowledgeProgressItems should return all items', () => {
      expect(selectors.selectKnowledgeProgressItems(mockState)).toEqual(mockState.knowledgeProgress.items);
    });

    it('selectKnowledgeProgressStatistics should return statistics', () => {
      expect(selectors.selectKnowledgeProgressStatistics(mockState)).toEqual(mockState.knowledgeProgress.statistics);
    });

    it('selectKnowledgeProgressStatus should return status', () => {
      expect(selectors.selectKnowledgeProgressStatus(mockState)).toBe('succeeded');
    });

    it('selectKnowledgeProgressError should return error', () => {
      expect(selectors.selectKnowledgeProgressError(mockState)).toBeNull();
    });

    it('selectKnowledgeProgressLastUpdated should return last updated timestamp', () => {
      expect(selectors.selectKnowledgeProgressLastUpdated(mockState)).toBe('2025-01-07T10:00:00.000Z');
    });
  });

  describe('loading state selectors', () => {
    it('selectIsKnowledgeProgressLoading should return false when not loading', () => {
      expect(selectors.selectIsKnowledgeProgressLoading(mockState)).toBe(false);
    });

    it('selectIsKnowledgeProgressLoading should return true when loading', () => {
      const loadingState = {
        ...mockState,
        knowledgeProgress: {
          ...mockState.knowledgeProgress,
          status: 'loading'
        }
      };
      expect(selectors.selectIsKnowledgeProgressLoading(loadingState)).toBe(true);
    });
  });

  describe('item filtering selectors', () => {
    it('selectKnowledgePointProgressById should return specific item', () => {
      const result = selectors.selectKnowledgePointProgressById(mockState, 'kp_002');
      expect(result).toEqual({
        knowledge_point_id: 'kp_002',
        status: 'in_progress',
        proficiency_level: 2
      });
    });

    it('selectKnowledgePointProgressById should return undefined for non-existent item', () => {
      const result = selectors.selectKnowledgePointProgressById(mockState, 'kp_999');
      expect(result).toBeUndefined();
    });

    it('selectKnowledgeProgressByStatus should filter by status', () => {
      const completed = selectors.selectKnowledgeProgressByStatus(mockState, 'completed');
      expect(completed).toHaveLength(3);
      expect(completed.every(item => item.status === 'completed')).toBe(true);
    });

    it('selectCompletedKnowledgePoints should return only completed items', () => {
      const completed = selectors.selectCompletedKnowledgePoints(mockState);
      expect(completed).toHaveLength(3);
      expect(completed.map(item => item.knowledge_point_id)).toEqual(['kp_001', 'kp_004', 'kp_005']);
    });

    it('selectInProgressKnowledgePoints should return only in-progress items', () => {
      const inProgress = selectors.selectInProgressKnowledgePoints(mockState);
      expect(inProgress).toHaveLength(1);
      expect(inProgress[0].knowledge_point_id).toBe('kp_002');
    });
  });

  describe('statistics selectors', () => {
    it('selectNotStartedCount should return count of not started items', () => {
      expect(selectors.selectNotStartedCount(mockState)).toBe(1);
    });

    it('selectOverallProgressPercentage should calculate percentage correctly', () => {
      expect(selectors.selectOverallProgressPercentage(mockState)).toBe(60); // 3/5 * 100
    });

    it('selectOverallProgressPercentage should return 0 when no items', () => {
      const emptyState = {
        knowledgeProgress: {
          ...mockState.knowledgeProgress,
          statistics: {
            total: { completed: 0, in_progress: 0, not_started: 0, total: 0 },
            by_category: {}
          }
        }
      };
      expect(selectors.selectOverallProgressPercentage(emptyState)).toBe(0);
    });
  });

  describe('category selectors', () => {
    it('selectProgressByCategory should return category progress', () => {
      const algebraProgress = selectors.selectProgressByCategory(mockState, 'algebra');
      expect(algebraProgress).toEqual({
        completed: 2,
        in_progress: 0,
        not_started: 1,
        total: 3
      });
    });

    it('selectProgressByCategory should return zeros for non-existent category', () => {
      const result = selectors.selectProgressByCategory(mockState, 'calculus');
      expect(result).toEqual({
        completed: 0,
        in_progress: 0,
        not_started: 0,
        total: 0
      });
    });

    it('selectCategoryProgressPercentage should calculate percentage', () => {
      const percentage = selectors.selectCategoryProgressPercentage.resultFunc(
        { completed: 2, in_progress: 0, not_started: 1, total: 3 }
      );
      expect(percentage).toBe(67); // Math.round(2/3 * 100)
    });

    it('selectCategoriesWithProgress should return all categories with percentages', () => {
      const categories = selectors.selectCategoriesWithProgress(mockState);
      expect(categories).toEqual([
        {
          category: 'algebra',
          completed: 2,
          in_progress: 0,
          not_started: 1,
          total: 3,
          percentage: 67
        },
        {
          category: 'geometry',
          completed: 1,
          in_progress: 1,
          not_started: 0,
          total: 2,
          percentage: 50
        }
      ]);
    });
  });

  describe('proficiency selectors', () => {
    it('selectKnowledgePointsNeedingReview should return completed items with low proficiency', () => {
      const needReview = selectors.selectKnowledgePointsNeedingReview(mockState);
      expect(needReview).toHaveLength(1);
      expect(needReview[0].knowledge_point_id).toBe('kp_004');
    });

    it('selectMasteredKnowledgePoints should return items with high proficiency', () => {
      const mastered = selectors.selectMasteredKnowledgePoints(mockState);
      expect(mastered).toHaveLength(2);
      expect(mastered.map(item => item.knowledge_point_id)).toEqual(['kp_001', 'kp_005']);
    });
  });

  describe('utility selectors', () => {
    it('selectHasAnyProgress should return true when items exist', () => {
      expect(selectors.selectHasAnyProgress(mockState)).toBe(true);
    });

    it('selectHasAnyProgress should return false when no items', () => {
      const emptyState = {
        knowledgeProgress: {
          ...mockState.knowledgeProgress,
          items: []
        }
      };
      expect(selectors.selectHasAnyProgress(emptyState)).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should handle missing statistics gracefully', () => {
      const brokenState = {
        knowledgeProgress: {
          ...mockState.knowledgeProgress,
          statistics: {
            total: {},
            by_category: {}
          }
        }
      };
      expect(selectors.selectNotStartedCount(brokenState)).toBe(0);
    });

    it('should handle null by_category', () => {
      const brokenState = {
        knowledgeProgress: {
          ...mockState.knowledgeProgress,
          statistics: {
            total: { completed: 0, in_progress: 0, not_started: 0, total: 0 },
            by_category: null
          }
        }
      };
      expect(selectors.selectCategoriesWithProgress(brokenState)).toEqual([]);
    });
  });
});