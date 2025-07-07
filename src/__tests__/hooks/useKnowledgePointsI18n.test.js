import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { 
  useKnowledgeCategories, 
  useKnowledgeSubcategories, 
  useKnowledgePoints,
  useKnowledgePointsUi 
} from '../../hooks/useKnowledgePointsI18n';
import KnowledgePointsI18nService from '../../api/KnowledgePointsI18nService';
import KnowledgeService from '../../api/KnowledgeService';

// Mock dependencies
jest.mock('../../api/KnowledgePointsI18nService');
jest.mock('../../api/KnowledgeService');
jest.mock('../../utils/envHelper', () => ({
  getEnv: jest.fn(() => 'http://localhost:8888/api')
}));
jest.mock('../../i18n', () => ({
  useI18n: () => ({ 
    t: (key, options) => options?.defaultValue || key,
    locale: 'en' 
  })
}));
jest.mock('../../context/FeatureFlagsContext', () => ({
  useFeatureFlags: () => ({ enableKnowledgePointsI18n: true })
}));

describe('useKnowledgePointsI18n hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useKnowledgeCategories', () => {
    const mockCategories = [
      { id: 'cat1', key: 'algebra', name: 'Algebra' },
      { id: 'cat2', key: 'geometry', name: 'Geometry' }
    ];

    it('should fetch categories using i18n service', async () => {
      KnowledgePointsI18nService.getCategories.mockResolvedValue(mockCategories);

      const { result } = renderHook(() => useKnowledgeCategories());

      expect(result.current.loading).toBe(true);
      
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getCategories).toHaveBeenCalled();
      expect(result.current.categories).toHaveLength(2);
      expect(result.current.categories[0].name).toBe('knowledgePoints.categories.algebra.name');
      expect(result.current.error).toBeNull();
    });

    it('should handle errors when fetching categories', async () => {
      const error = new Error('Network error');
      KnowledgePointsI18nService.getCategories.mockRejectedValue(error);

      const { result } = renderHook(() => useKnowledgeCategories());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toEqual(error);
      expect(result.current.categories).toEqual([]);
    });

    it('should provide refetch function', async () => {
      KnowledgePointsI18nService.getCategories.mockResolvedValue(mockCategories);

      const { result } = renderHook(() => useKnowledgeCategories());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getCategories).toHaveBeenCalledTimes(1);

      // Call refetch
      await waitFor(() => result.current.refetch());

      expect(KnowledgePointsI18nService.getCategories).toHaveBeenCalledTimes(2);
    });
  });

  describe('useKnowledgeSubcategories', () => {
    const mockSubcategories = [
      { id: 'sub1', key: 'basic', name: 'Basic Algebra' },
      { id: 'sub2', key: 'equations', name: 'Equations' }
    ];

    it('should fetch subcategories for a category', async () => {
      KnowledgePointsI18nService.getSubcategories.mockResolvedValue(mockSubcategories);

      const { result } = renderHook(() => useKnowledgeSubcategories('algebra'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getSubcategories).toHaveBeenCalledWith('algebra');
      expect(result.current.subcategories).toHaveLength(2);
      expect(result.current.subcategories[0].name).toBe('knowledgePoints.subcategories.algebra.basic.name');
    });

    it('should return empty array when no category is provided', async () => {
      const { result } = renderHook(() => useKnowledgeSubcategories(null));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getSubcategories).not.toHaveBeenCalled();
      expect(result.current.subcategories).toEqual([]);
    });

    it('should handle errors', async () => {
      const error = new Error('Failed to fetch');
      KnowledgePointsI18nService.getSubcategories.mockRejectedValue(error);

      const { result } = renderHook(() => useKnowledgeSubcategories('algebra'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useKnowledgePoints', () => {
    const mockKnowledgePoints = [
      { 
        id: 'kp1', 
        content_key: 'quadratic_equations',
        title: 'Quadratic Equations',
        description: 'Learn about quadratic equations'
      },
      { 
        id: 'kp2', 
        content_key: 'linear_equations',
        title: 'Linear Equations',
        description: 'Learn about linear equations'
      }
    ];

    it('should fetch knowledge points by subcategory', async () => {
      KnowledgePointsI18nService.getKnowledgePointsBySubcategory.mockResolvedValue(mockKnowledgePoints);

      const { result } = renderHook(() => useKnowledgePoints('algebra', 'equations'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getKnowledgePointsBySubcategory).toHaveBeenCalledWith('algebra', 'equations');
      expect(result.current.knowledgePoints).toHaveLength(2);
      // The title should be the translation key since we mock useI18n to return the key
      // but the hook uses defaultValue which our mock returns instead
      expect(result.current.knowledgePoints[0].title).toBe('Quadratic Equations');
      expect(result.current.pagination.total).toBe(2);
    });

    it('should return empty array when no category is provided', async () => {
      const { result } = renderHook(() => useKnowledgePoints(null, null));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.knowledgePoints).toEqual([]);
    });

    it('should provide getContentKey function', async () => {
      KnowledgePointsI18nService.getKnowledgePointsBySubcategory.mockResolvedValue(mockKnowledgePoints);

      const { result } = renderHook(() => useKnowledgePoints('algebra', 'equations'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      const contentKey = result.current.getContentKey(mockKnowledgePoints[0]);
      expect(contentKey).toBe('quadratic_equations');
    });

    it('should handle errors', async () => {
      const error = new Error('Failed to fetch knowledge points');
      KnowledgePointsI18nService.getKnowledgePointsBySubcategory.mockRejectedValue(error);

      const { result } = renderHook(() => useKnowledgePoints('algebra', 'equations'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toEqual(error);
    });

    it('should provide refetch function', async () => {
      KnowledgePointsI18nService.getKnowledgePointsBySubcategory.mockResolvedValue(mockKnowledgePoints);

      const { result } = renderHook(() => useKnowledgePoints('algebra', 'equations'));

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgePointsI18nService.getKnowledgePointsBySubcategory).toHaveBeenCalledTimes(1);

      await waitFor(() => result.current.refetch());

      expect(KnowledgePointsI18nService.getKnowledgePointsBySubcategory).toHaveBeenCalledTimes(2);
    });
  });

  describe('useKnowledgePointsUi', () => {
    it('should return translated UI strings', () => {
      const { result } = renderHook(() => useKnowledgePointsUi());

      expect(result.current.title).toBe('knowledgePoints.ui.title');
      expect(result.current.categories).toBe('knowledgePoints.ui.categories');
      expect(result.current.selectCategory).toBe('knowledgePoints.ui.selectCategory');
      expect(result.current.examplePrefix).toBe('Example');
      expect(result.current.problemLabel).toBe('Problem');
      expect(result.current.solutionLabel).toBe('Solution');
      expect(result.current.noExamples).toBe('No examples available');
    });
  });

  describe('Legacy mode (enableKnowledgePointsI18n = false)', () => {
    it('should use legacy KnowledgeService when feature flag is disabled', async () => {
      const mockCategories = [
        { id: 'cat1', name: 'Algebra' },
        { id: 'cat2', name: 'Geometry' }
      ];
      
      KnowledgeService.getCategories.mockResolvedValue(mockCategories);

      // Temporarily override the mock to return false for the feature flag
      const originalMock = jest.requireMock('../../context/FeatureFlagsContext').useFeatureFlags;
      jest.requireMock('../../context/FeatureFlagsContext').useFeatureFlags = () => ({ 
        enableKnowledgePointsI18n: false 
      });

      const { result } = renderHook(() => useKnowledgeCategories());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(KnowledgeService.getCategories).toHaveBeenCalled();
      expect(KnowledgePointsI18nService.getCategories).not.toHaveBeenCalled();
      expect(result.current.categories).toEqual(mockCategories);

      // Restore the original mock
      jest.requireMock('../../context/FeatureFlagsContext').useFeatureFlags = originalMock;
    });
  });
});