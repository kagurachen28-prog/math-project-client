/**
 * Custom Hooks for Knowledge Points i18n
 * 
 * This file provides custom React hooks for accessing internationalized knowledge points
 * and integrating with the feature flags system.
 * Note: The Knowledge Points API is read-only.
 */

import { useState, useEffect, useCallback } from 'react';
import { useI18n } from '../i18n';
import { useFeatureFlags } from '../context/FeatureFlagsContext';
import KnowledgePointsI18nService from '../api/KnowledgePointsI18nService';

// Import legacy service for backward compatibility
import KnowledgeService from '../api/KnowledgeService';

/**
 * Hook for using knowledge point categories with i18n support
 * @returns {Object} Categories data and loading state
 */
export const useKnowledgeCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useI18n();
  const { enableKnowledgePointsI18n } = useFeatureFlags();

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (enableKnowledgePointsI18n) {
          // Use new i18n service
          const categoriesData = await KnowledgePointsI18nService.getCategories();
          setCategories(categoriesData);
        } else {
          // Use legacy service
          const categoriesData = await KnowledgeService.getCategories();
          setCategories(categoriesData);
        }
      } catch (err) {
        console.error('Error fetching knowledge categories:', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [enableKnowledgePointsI18n]);

  // Transform categories with translations
  const transformedCategories = categories.map(category => {
    // If using new i18n system, the categories have keys
    if (enableKnowledgePointsI18n) {
      return {
        ...category,
        name: t(`knowledgePoints.categories.${category.key}.name`),
        description: t(`knowledgePoints.categories.${category.key}.description`)
      };
    }
    
    // If using legacy system, return as is
    return category;
  });

  return {
    categories: transformedCategories,
    loading,
    error,
    refetch: async () => {
      setLoading(true);
      try {
        if (enableKnowledgePointsI18n) {
          const categoriesData = await KnowledgePointsI18nService.getCategories();
          setCategories(categoriesData);
        } else {
          const categoriesData = await KnowledgeService.getCategories();
          setCategories(categoriesData);
        }
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
  };
};

/**
 * Hook for using knowledge point subcategories with i18n support
 * @param {string} categoryKey - The category key
 * @returns {Object} Subcategories data and loading state
 */
export const useKnowledgeSubcategories = (categoryKey) => {
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useI18n();
  const { enableKnowledgePointsI18n } = useFeatureFlags();

  // Fetch subcategories
  useEffect(() => {
    const fetchSubcategories = async () => {
      if (!categoryKey) {
        setSubcategories([]);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        if (enableKnowledgePointsI18n) {
          // Use new i18n service
          const subcategoriesData = await KnowledgePointsI18nService.getSubcategories(categoryKey);
          setSubcategories(subcategoriesData);
        } else {
          // Use legacy service
          const subcategoriesData = await KnowledgeService.getSubcategories(categoryKey);
          setSubcategories(subcategoriesData);
        }
      } catch (err) {
        console.error(`Error fetching subcategories for category '${categoryKey}':`, err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubcategories();
  }, [categoryKey, enableKnowledgePointsI18n]);

  // Transform subcategories with translations
  const transformedSubcategories = subcategories.map(subcategory => {
    // If using new i18n system, the subcategories have keys
    if (enableKnowledgePointsI18n) {
      return {
        ...subcategory,
        name: t(`knowledgePoints.subcategories.${categoryKey}.${subcategory.key}.name`),
        description: t(`knowledgePoints.subcategories.${categoryKey}.${subcategory.key}.description`)
      };
    }
    
    // If using legacy system, return as is
    return subcategory;
  });

  return {
    subcategories: transformedSubcategories,
    loading,
    error,
    refetch: async () => {
      if (!categoryKey) return;
      
      setLoading(true);
      try {
        if (enableKnowledgePointsI18n) {
          const subcategoriesData = await KnowledgePointsI18nService.getSubcategories(categoryKey);
          setSubcategories(subcategoriesData);
        } else {
          const subcategoriesData = await KnowledgeService.getSubcategories(categoryKey);
          setSubcategories(subcategoriesData);
        }
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
  };
};

/**
 * Hook for using knowledge points with i18n support and pagination
 * @param {string} categoryKey - The category key
 * @param {string} subcategoryKey - The subcategory key
 * @param {Object} paginationOptions - Pagination options
 * @param {number} paginationOptions.start - Starting index (0-based)
 * @param {number} paginationOptions.limit - Number of items per page
 * @returns {Object} Knowledge points data, pagination info, and loading state
 */
export const useKnowledgePoints = (categoryKey, subcategoryKey, paginationOptions = {}) => {
  const [knowledgePoints, setKnowledgePoints] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    start: 0,
    limit: 20,
    hasMore: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useI18n();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  
  // Set default pagination options
  const { start = 0, limit = 20 } = paginationOptions;

  // Fetch knowledge points
  useEffect(() => {
    const fetchKnowledgePoints = async () => {
      if (!categoryKey) {
        setKnowledgePoints([]);
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      try {
        if (enableKnowledgePointsI18n) {
          // Use new i18n service
          const knowledgePointsData = await KnowledgePointsI18nService.getKnowledgePointsBySubcategory(
            categoryKey,
            subcategoryKey
          );
          setKnowledgePoints(knowledgePointsData);
          // For i18n service, we don't have pagination yet, so set default values
          setPagination({
            total: knowledgePointsData.length,
            start: 0,
            limit: knowledgePointsData.length,
            hasMore: false
          });
        } else {
          // Use legacy service with new pagination
          if (subcategoryKey) {
            // If subcategory is provided, use the subcategory-specific method
            const result = await KnowledgeService.getKnowledgePointsBySubcategory(
              categoryKey, 
              subcategoryKey,
              { start, limit }
            );
            setKnowledgePoints(result.knowledgePoints);
            setPagination(result.pagination);
          } else {
            // Otherwise use the category method
            const result = await KnowledgeService.getKnowledgePointsByCategory(
              categoryKey,
              { start, limit }
            );
            setKnowledgePoints(result.knowledgePoints);
            setPagination(result.pagination);
          }
        }
      } catch (err) {
        console.error(
          `Error fetching knowledge points for category '${categoryKey}'${subcategoryKey ? ` and subcategory '${subcategoryKey}'` : ''}:`,
          err
        );
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchKnowledgePoints();
  }, [categoryKey, subcategoryKey, start, limit, enableKnowledgePointsI18n]);

  // Helper to get content key for a knowledge point
  const getContentKey = useCallback((knowledgePoint) => {
    if (enableKnowledgePointsI18n) {
      return knowledgePoint.content_key;
    }
    return `${categoryKey}_${subcategoryKey || 'all'}_${knowledgePoint.id}`;
  }, [categoryKey, subcategoryKey, enableKnowledgePointsI18n]);

  // Transform knowledge points with translations
  const transformedKnowledgePoints = knowledgePoints.map(knowledgePoint => {
    // If using new i18n system, add translations
    if (enableKnowledgePointsI18n) {
      const contentKey = getContentKey(knowledgePoint);
      return {
        ...knowledgePoint,
        title: t(`knowledgePoints.content.${contentKey}.title`, { defaultValue: knowledgePoint.title || contentKey }),
        description: t(`knowledgePoints.content.${contentKey}.description`, { defaultValue: knowledgePoint.description || '' })
      };
    }
    
    // If using legacy system, return as is
    return knowledgePoint;
  });

  // Function to load more items (for pagination)
  const loadMore = useCallback(async () => {
    if (!categoryKey || loading || !pagination.hasMore) return;
    
    const nextStart = pagination.start + pagination.limit;
    
    setLoading(true);
    try {
      let result;
      
      if (enableKnowledgePointsI18n) {
        // For i18n service we don't have pagination yet
        return;
      } else {
        // Use legacy service with pagination
        if (subcategoryKey) {
          result = await KnowledgeService.getKnowledgePointsBySubcategory(
            categoryKey, 
            subcategoryKey,
            { start: nextStart, limit }
          );
        } else {
          result = await KnowledgeService.getKnowledgePointsByCategory(
            categoryKey, 
            { start: nextStart, limit }
          );
        }
        
        // Append new items to existing list
        setKnowledgePoints(prevPoints => [...prevPoints, ...result.knowledgePoints]);
        setPagination(result.pagination);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [categoryKey, subcategoryKey, pagination, loading, limit, enableKnowledgePointsI18n]);

  return {
    knowledgePoints: transformedKnowledgePoints,
    pagination,
    loading,
    error,
    loadMore,
    refetch: async (newStart = 0, newLimit = limit) => {
      if (!categoryKey) return;
      
      setLoading(true);
      try {
        if (enableKnowledgePointsI18n) {
          // Use i18n service (no pagination)
          const knowledgePointsData = await KnowledgePointsI18nService.getKnowledgePointsBySubcategory(
            categoryKey,
            subcategoryKey
          );
          setKnowledgePoints(knowledgePointsData);
          setPagination({
            total: knowledgePointsData.length,
            start: 0,
            limit: knowledgePointsData.length,
            hasMore: false
          });
        } else {
          // Use legacy service with pagination
          let result;
          if (subcategoryKey) {
            result = await KnowledgeService.getKnowledgePointsBySubcategory(
              categoryKey, 
              subcategoryKey,
              { start: newStart, limit: newLimit }
            );
          } else {
            result = await KnowledgeService.getKnowledgePointsByCategory(
              categoryKey,
              { start: newStart, limit: newLimit }
            );
          }
          setKnowledgePoints(result.knowledgePoints);
          setPagination(result.pagination);
        }
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    getContentKey
  };
};

/**
 * Hook for accessing knowledge point UI translations
 * @returns {Object} Translated UI strings
 */
export const useKnowledgePointsUi = () => {
  const { t } = useI18n();
  
  return {
    title: t('knowledgePoints.ui.title'),
    categories: t('knowledgePoints.ui.categories'),
    subcategories: t('knowledgePoints.ui.subcategories'),
    selectCategory: t('knowledgePoints.ui.selectCategory'),
    selectSubcategory: t('knowledgePoints.ui.selectSubcategory'),
    noCategory: t('knowledgePoints.ui.noCategory'),
    noSubcategory: t('knowledgePoints.ui.noSubcategory'),
    details: t('knowledgePoints.ui.details'),
    examples: t('knowledgePoints.ui.examples'),
    examplePrefix: t('knowledgePoints.ui.examplePrefix', { defaultValue: 'Example' }),
    problemLabel: t('knowledgePoints.ui.problemLabel', { defaultValue: 'Problem' }),
    solutionLabel: t('knowledgePoints.ui.solutionLabel', { defaultValue: 'Solution' }),
    noExamples: t('knowledgePoints.ui.noExamples', { defaultValue: 'No examples available' }),
    noDetails: t('knowledgePoints.ui.noDetails', { defaultValue: 'No detailed information available' }),
    relatedConcepts: t('knowledgePoints.ui.relatedConcepts'),
    noKnowledgePoints: t('knowledgePoints.ui.noKnowledgePoints'),
    loadingKnowledgePoints: t('knowledgePoints.ui.loadingKnowledgePoints'),
    search: t('knowledgePoints.ui.search'),
    languageSelector: t('knowledgePoints.ui.languageSelector'),
    backToList: t('knowledgePoints.ui.backToList')
  };
};