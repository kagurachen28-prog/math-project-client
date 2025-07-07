import { configureStore } from '@reduxjs/toolkit';
import knowledgeProgressReducer, {
  fetchKnowledgeProgress,
  updateKnowledgeProgress,
  batchUpdateKnowledgeProgress,
  updateKnowledgePointStatus
} from '../../redux/slices/knowledgeProgressSlice';
import KnowledgeProgressService from '../../api/KnowledgeProgressService';

// Mock the service
jest.mock('../../api/KnowledgeProgressService');

describe('knowledgeProgressSlice', () => {
  let store;

  beforeEach(() => {
    // Create a fresh store for each test
    store = configureStore({
      reducer: {
        knowledgeProgress: knowledgeProgressReducer
      }
    });
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().knowledgeProgress;
      expect(state).toEqual({
        items: [],
        statistics: {
          total: { completed: 0, in_progress: 0, not_started: 0, total: 0 },
          by_category: {}
        },
        status: 'idle',
        error: null,
        lastUpdated: null
      });
    });
  });

  describe('synchronous actions', () => {
    it('should handle updateKnowledgePointStatus for existing item', () => {
      // First add an item to the state
      const initialItem = {
        knowledge_point_id: 'kp_001',
        status: 'not_started',
        proficiency_level: 0,
        updated_at: '2025-01-01T00:00:00.000Z'
      };
      
      store = configureStore({
        reducer: {
          knowledgeProgress: knowledgeProgressReducer
        },
        preloadedState: {
          knowledgeProgress: {
            items: [initialItem],
            statistics: {
              total: { completed: 0, in_progress: 0, not_started: 1, total: 1 },
              by_category: {}
            },
            status: 'idle',
            error: null,
            lastUpdated: null
          }
        }
      });

      // Update the item
      store.dispatch(updateKnowledgePointStatus({
        knowledgePointId: 'kp_001',
        status: 'completed',
        proficiencyLevel: 3
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.items[0].status).toBe('completed');
      expect(state.items[0].proficiency_level).toBe(3);
    });

    it('should handle updateKnowledgePointStatus for new item', () => {
      store.dispatch(updateKnowledgePointStatus({
        knowledgePointId: 'kp_002',
        status: 'in_progress',
        proficiencyLevel: 1
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toMatchObject({
        knowledge_point_id: 'kp_002',
        status: 'in_progress',
        proficiency_level: 1
      });
      expect(state.items[0].updated_at).toBeDefined();
    });
  });

  describe('async actions - fetchKnowledgeProgress', () => {
    it('should handle fetchKnowledgeProgress.pending', () => {
      store.dispatch(fetchKnowledgeProgress.pending());
      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('loading');
    });

    it('should handle fetchKnowledgeProgress.fulfilled', async () => {
      const mockData = {
        progress: [
          { knowledge_point_id: 'kp_001', status: 'completed', proficiency_level: 3 },
          { knowledge_point_id: 'kp_002', status: 'in_progress', proficiency_level: 1 }
        ],
        statistics: {
          total: { completed: 1, in_progress: 1, not_started: 0, total: 2 },
          by_category: { algebra: { completed: 1, total: 1 } }
        }
      };

      KnowledgeProgressService.getUserKnowledgeProgress.mockResolvedValue(mockData);

      await store.dispatch(fetchKnowledgeProgress('user123'));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('succeeded');
      expect(state.items).toEqual(mockData.progress);
      expect(state.statistics).toEqual(mockData.statistics);
      expect(state.lastUpdated).toBeDefined();
    });

    it('should handle fetchKnowledgeProgress.rejected', async () => {
      const errorMessage = 'Failed to fetch progress';
      KnowledgeProgressService.getUserKnowledgeProgress.mockRejectedValue(
        new Error(errorMessage)
      );

      await store.dispatch(fetchKnowledgeProgress('user123'));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('failed');
      expect(state.error).toBe(errorMessage);
    });
  });

  describe('async actions - updateKnowledgeProgress', () => {
    it('should handle updateKnowledgeProgress.fulfilled for existing item', async () => {
      // Set initial state with an item
      store = configureStore({
        reducer: {
          knowledgeProgress: knowledgeProgressReducer
        },
        preloadedState: {
          knowledgeProgress: {
            items: [{
              knowledge_point_id: 'kp_001',
              status: 'not_started',
              proficiency_level: 0
            }],
            statistics: {
              total: { completed: 0, in_progress: 0, not_started: 1, total: 1 },
              by_category: {}
            },
            status: 'idle',
            error: null,
            lastUpdated: null
          }
        }
      });

      const updatedItem = {
        knowledge_point_id: 'kp_001',
        status: 'completed',
        proficiency_level: 3,
        updated_at: '2025-01-02T00:00:00.000Z'
      };

      KnowledgeProgressService.updateKnowledgeProgress.mockResolvedValue(updatedItem);

      await store.dispatch(updateKnowledgeProgress({
        userId: 'user123',
        knowledgePointId: 'kp_001',
        status: 'completed',
        proficiencyLevel: 3
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('succeeded');
      expect(state.items[0]).toEqual(updatedItem);
      expect(state.lastUpdated).toBeDefined();
    });

    it('should handle updateKnowledgeProgress.fulfilled for new item', async () => {
      const newItem = {
        knowledge_point_id: 'kp_003',
        status: 'in_progress',
        proficiency_level: 1,
        updated_at: '2025-01-02T00:00:00.000Z'
      };

      KnowledgeProgressService.updateKnowledgeProgress.mockResolvedValue(newItem);

      await store.dispatch(updateKnowledgeProgress({
        userId: 'user123',
        knowledgePointId: 'kp_003',
        status: 'in_progress',
        proficiencyLevel: 1
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toEqual(newItem);
    });

    it('should handle updateKnowledgeProgress.rejected', async () => {
      const errorMessage = 'Failed to update progress';
      KnowledgeProgressService.updateKnowledgeProgress.mockRejectedValue(
        new Error(errorMessage)
      );

      await store.dispatch(updateKnowledgeProgress({
        userId: 'user123',
        knowledgePointId: 'kp_001',
        status: 'completed',
        proficiencyLevel: 3
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('failed');
      expect(state.error).toBe(errorMessage);
    });
  });

  describe('async actions - batchUpdateKnowledgeProgress', () => {
    it('should handle batchUpdateKnowledgeProgress.fulfilled', async () => {
      // Set initial state
      store = configureStore({
        reducer: {
          knowledgeProgress: knowledgeProgressReducer
        },
        preloadedState: {
          knowledgeProgress: {
            items: [{
              knowledge_point_id: 'kp_001',
              status: 'not_started',
              proficiency_level: 0
            }],
            statistics: {
              total: { completed: 0, in_progress: 0, not_started: 1, total: 1 },
              by_category: {}
            },
            status: 'idle',
            error: null,
            lastUpdated: null
          }
        }
      });

      const updateItems = [
        { knowledge_point_id: 'kp_001', status: 'completed', proficiency_level: 3 },
        { knowledge_point_id: 'kp_002', status: 'in_progress', proficiency_level: 1 }
      ];

      KnowledgeProgressService.batchUpdateKnowledgeProgress.mockResolvedValue({
        success: true,
        updated: 2
      });

      await store.dispatch(batchUpdateKnowledgeProgress({
        userId: 'user123',
        items: updateItems
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('succeeded');
      expect(state.items).toHaveLength(2);
      expect(state.items[0].status).toBe('completed');
      expect(state.items[0].proficiency_level).toBe(3);
      expect(state.items[1].knowledge_point_id).toBe('kp_002');
      expect(state.lastUpdated).toBeDefined();
    });

    it('should handle batchUpdateKnowledgeProgress.rejected', async () => {
      const errorMessage = 'Failed to batch update';
      KnowledgeProgressService.batchUpdateKnowledgeProgress.mockRejectedValue(
        new Error(errorMessage)
      );

      await store.dispatch(batchUpdateKnowledgeProgress({
        userId: 'user123',
        items: []
      }));

      const state = store.getState().knowledgeProgress;
      expect(state.status).toBe('failed');
      expect(state.error).toBe(errorMessage);
    });
  });

  describe('error handling with response data', () => {
    it('should handle API error response in fetchKnowledgeProgress', async () => {
      const errorResponse = {
        response: {
          data: 'Unauthorized access'
        }
      };
      
      KnowledgeProgressService.getUserKnowledgeProgress.mockRejectedValue(errorResponse);

      await store.dispatch(fetchKnowledgeProgress('user123'));

      const state = store.getState().knowledgeProgress;
      expect(state.error).toBe('Unauthorized access');
    });
  });
});