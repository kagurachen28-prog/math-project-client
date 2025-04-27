import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import KnowledgeProgressService from '../../api/KnowledgeProgressService';

/**
 * Async thunk to fetch user's knowledge progress with statistics
 */
export const fetchKnowledgeProgress = createAsyncThunk(
  'knowledgeProgress/fetchProgress',
  async (userId, { rejectWithValue }) => {
    try {
      const data = await KnowledgeProgressService.getUserKnowledgeProgress(userId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

/**
 * Async thunk to update a single knowledge point's progress
 */
export const updateKnowledgeProgress = createAsyncThunk(
  'knowledgeProgress/updateProgress',
  async ({ userId, knowledgePointId, status, proficiencyLevel }, { rejectWithValue }) => {
    try {
      const data = await KnowledgeProgressService.updateKnowledgeProgress(
        userId, 
        knowledgePointId, 
        status, 
        proficiencyLevel
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

/**
 * Async thunk to batch update knowledge point progress
 */
export const batchUpdateKnowledgeProgress = createAsyncThunk(
  'knowledgeProgress/batchUpdate',
  async ({ userId, items }, { rejectWithValue }) => {
    try {
      const data = await KnowledgeProgressService.batchUpdateKnowledgeProgress(userId, items);
      return { userId, items, result: data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

/**
 * Knowledge progress slice for Redux store
 */
const knowledgeProgressSlice = createSlice({
  name: 'knowledgeProgress',
  initialState: {
    items: [],
    statistics: {
      total: { completed: 0, in_progress: 0, not_started: 0, total: 0 },
      by_category: {}
    },
    status: 'idle', // 'idle', 'loading', 'succeeded', 'failed'
    error: null,
    lastUpdated: null
  },
  reducers: {
    // Optimistic update of a knowledge point's status without API call
    // Useful for immediate UI feedback before API call completes
    updateKnowledgePointStatus(state, action) {
      const { knowledgePointId, status, proficiencyLevel } = action.payload;
      
      const existingIndex = state.items.findIndex(
        item => item.knowledge_point_id === knowledgePointId
      );
      
      if (existingIndex >= 0) {
        // Update existing item
        state.items[existingIndex].status = status;
        if (proficiencyLevel !== undefined) {
          state.items[existingIndex].proficiency_level = proficiencyLevel;
        }
      } else {
        // Add new item
        state.items.push({
          knowledge_point_id: knowledgePointId,
          status,
          proficiency_level: proficiencyLevel,
          updated_at: new Date().toISOString()
        });
      }
      
      // This is a simplified update of statistics. In a real app,
      // we would recalculate the full statistics based on all items.
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch progress
      .addCase(fetchKnowledgeProgress.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchKnowledgeProgress.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.progress;
        state.statistics = action.payload.statistics;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchKnowledgeProgress.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch knowledge progress';
      })
      
      // Update knowledge point progress
      .addCase(updateKnowledgeProgress.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(updateKnowledgeProgress.fulfilled, (state, action) => {
        state.status = 'succeeded';
        
        // Find and update the item in the items array
        const updatedItem = action.payload;
        const existingIndex = state.items.findIndex(
          item => item.knowledge_point_id === updatedItem.knowledge_point_id
        );
        
        if (existingIndex >= 0) {
          state.items[existingIndex] = updatedItem;
        } else {
          state.items.push(updatedItem);
        }
        
        // Note: For a complete update, we should refetch statistics here,
        // but for simplicity we'll skip that in this implementation.
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(updateKnowledgeProgress.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to update knowledge progress';
      })
      
      // Batch update
      .addCase(batchUpdateKnowledgeProgress.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(batchUpdateKnowledgeProgress.fulfilled, (state, action) => {
        state.status = 'succeeded';
        
        // For each updated item, update our local state
        action.payload.items.forEach(updatedItem => {
          const existingIndex = state.items.findIndex(
            item => item.knowledge_point_id === updatedItem.knowledge_point_id
          );
          
          if (existingIndex >= 0) {
            state.items[existingIndex].status = updatedItem.status;
            if (updatedItem.proficiency_level) {
              state.items[existingIndex].proficiency_level = updatedItem.proficiency_level;
            }
            state.items[existingIndex].updated_at = new Date().toISOString();
          } else {
            state.items.push({
              knowledge_point_id: updatedItem.knowledge_point_id,
              status: updatedItem.status,
              proficiency_level: updatedItem.proficiency_level,
              user_id: action.payload.userId,
              updated_at: new Date().toISOString()
            });
          }
        });
        
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(batchUpdateKnowledgeProgress.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to batch update knowledge progress';
      });
  }
});

// Export actions and reducer
export const { updateKnowledgePointStatus } = knowledgeProgressSlice.actions;

export default knowledgeProgressSlice.reducer; 