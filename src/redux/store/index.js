import { configureStore } from '@reduxjs/toolkit';
import knowledgeProgressReducer from '../slices/knowledgeProgressSlice';

/**
 * Configure the Redux store
 */
const store = configureStore({
  reducer: {
    knowledgeProgress: knowledgeProgressReducer,
    // Add other reducers here as needed
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore specific action types for non-serializable data (like Date objects)
        ignoredActions: [
          'knowledgeProgress/updateProgress/fulfilled',
          'knowledgeProgress/batchUpdate/fulfilled'
        ],
        // Ignore specific paths in the state for non-serializable data
        ignoredPaths: ['knowledgeProgress.lastUpdated'],
      },
    }),
});

export default store; 