import { createSelector } from '@reduxjs/toolkit';

/**
 * Base selector to get the knowledge progress state
 */
export const selectKnowledgeProgress = (state) => state.knowledgeProgress;

/**
 * Select all knowledge progress items
 */
export const selectKnowledgeProgressItems = createSelector(
  [selectKnowledgeProgress],
  (knowledgeProgress) => knowledgeProgress.items
);

/**
 * Select knowledge progress statistics
 */
export const selectKnowledgeProgressStatistics = createSelector(
  [selectKnowledgeProgress],
  (knowledgeProgress) => knowledgeProgress.statistics
);

/**
 * Select loading status
 */
export const selectKnowledgeProgressStatus = createSelector(
  [selectKnowledgeProgress],
  (knowledgeProgress) => knowledgeProgress.status
);

/**
 * Select if knowledge progress is loading
 */
export const selectIsKnowledgeProgressLoading = createSelector(
  [selectKnowledgeProgressStatus],
  (status) => status === 'loading'
);

/**
 * Select error state
 */
export const selectKnowledgeProgressError = createSelector(
  [selectKnowledgeProgress],
  (knowledgeProgress) => knowledgeProgress.error
);

/**
 * Select last updated timestamp
 */
export const selectKnowledgeProgressLastUpdated = createSelector(
  [selectKnowledgeProgress],
  (knowledgeProgress) => knowledgeProgress.lastUpdated
);

/**
 * Select progress for a specific knowledge point by ID
 */
export const selectKnowledgePointProgressById = createSelector(
  [selectKnowledgeProgressItems, (state, knowledgePointId) => knowledgePointId],
  (items, knowledgePointId) => 
    items.find(item => item.knowledge_point_id === knowledgePointId)
);

/**
 * Select progress items by status
 */
export const selectKnowledgeProgressByStatus = createSelector(
  [selectKnowledgeProgressItems, (state, status) => status],
  (items, status) => items.filter(item => item.status === status)
);

/**
 * Select completed knowledge points
 */
export const selectCompletedKnowledgePoints = createSelector(
  [selectKnowledgeProgressItems],
  (items) => items.filter(item => item.status === 'completed')
);

/**
 * Select in-progress knowledge points
 */
export const selectInProgressKnowledgePoints = createSelector(
  [selectKnowledgeProgressItems],
  (items) => items.filter(item => item.status === 'in_progress')
);

/**
 * Select not started knowledge points count
 */
export const selectNotStartedCount = createSelector(
  [selectKnowledgeProgressStatistics],
  (statistics) => statistics.total.not_started || 0
);

/**
 * Select overall progress percentage
 */
export const selectOverallProgressPercentage = createSelector(
  [selectKnowledgeProgressStatistics],
  (statistics) => {
    const { completed, total } = statistics.total;
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }
);

/**
 * Select progress by category
 */
export const selectProgressByCategory = createSelector(
  [selectKnowledgeProgressStatistics, (state, category) => category],
  (statistics, category) => {
    if (!category || !statistics.by_category[category]) {
      return { completed: 0, in_progress: 0, not_started: 0, total: 0 };
    }
    return statistics.by_category[category];
  }
);

/**
 * Select category progress percentage
 */
export const selectCategoryProgressPercentage = createSelector(
  [selectProgressByCategory],
  (categoryProgress) => {
    const { completed, total } = categoryProgress;
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }
);

/**
 * Select all categories with progress
 */
export const selectCategoriesWithProgress = createSelector(
  [selectKnowledgeProgressStatistics],
  (statistics) => {
    return Object.entries(statistics.by_category || {}).map(([category, progress]) => ({
      category,
      ...progress,
      percentage: progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0
    }));
  }
);

/**
 * Select if user has any progress
 */
export const selectHasAnyProgress = createSelector(
  [selectKnowledgeProgressItems],
  (items) => items.length > 0
);

/**
 * Select knowledge points that need review (proficiency < 3)
 */
export const selectKnowledgePointsNeedingReview = createSelector(
  [selectKnowledgeProgressItems],
  (items) => items.filter(item => 
    item.status === 'completed' && item.proficiency_level < 3
  )
);

/**
 * Select mastered knowledge points (proficiency >= 4)
 */
export const selectMasteredKnowledgePoints = createSelector(
  [selectKnowledgeProgressItems],
  (items) => items.filter(item => 
    item.status === 'completed' && item.proficiency_level >= 4
  )
);