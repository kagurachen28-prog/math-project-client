/**
 * Redux testing utilities
 */

import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { render } from '@testing-library/react';
import knowledgeProgressReducer from '../redux/slices/knowledgeProgressSlice';

// Create a test store with preloaded state
export const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: {
      knowledgeProgress: knowledgeProgressReducer,
      // Add other reducers as needed
    },
    preloadedState,
    // Disable middleware checks in tests for better performance
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
        immutableCheck: false,
      }),
  });
};

// Render with Redux Provider
export const renderWithRedux = (
  component,
  {
    preloadedState = {},
    store = createTestStore(preloadedState),
    ...renderOptions
  } = {}
) => {
  const Wrapper = ({ children }) => (
    <Provider store={store}>{children}</Provider>
  );

  return {
    ...render(component, { wrapper: Wrapper, ...renderOptions }),
    store,
  };
};

// Mock action creators
export const createMockAction = (type, payload) => ({
  type,
  payload,
});

// Mock async thunk
export const createMockAsyncThunk = (typePrefix) => {
  const pending = `${typePrefix}/pending`;
  const fulfilled = `${typePrefix}/fulfilled`;
  const rejected = `${typePrefix}/rejected`;

  const thunk = jest.fn();
  
  thunk.pending = createMockAction(pending);
  thunk.fulfilled = (payload) => createMockAction(fulfilled, payload);
  thunk.rejected = (error) => createMockAction(rejected, { error: error.message });
  
  thunk.typePrefix = typePrefix;
  thunk.pending.type = pending;
  thunk.fulfilled.type = fulfilled;
  thunk.rejected.type = rejected;

  return thunk;
};

// State builders for testing
export const buildKnowledgeProgressState = (overrides = {}) => ({
  items: [],
  loading: false,
  error: null,
  currentCategory: null,
  filters: {
    status: 'all',
    difficulty: 'all',
  },
  ...overrides,
});

export const buildAuthState = (overrides = {}) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  ...overrides,
});

export const buildExamState = (overrides = {}) => ({
  currentExam: null,
  questions: [],
  answers: {},
  timeRemaining: 0,
  isSubmitting: false,
  results: null,
  ...overrides,
});

// Selector test helpers
export const testSelector = (selector, state, expected) => {
  const result = selector(state);
  expect(result).toEqual(expected);
  return result;
};

// Action test helpers
export const expectAction = (store, actionType) => {
  const actions = store.getActions();
  const action = actions.find(a => a.type === actionType);
  expect(action).toBeDefined();
  return action;
};

export const expectActions = (store, actionTypes) => {
  const actions = store.getActions();
  const actionTypeSet = new Set(actions.map(a => a.type));
  
  actionTypes.forEach(type => {
    expect(actionTypeSet.has(type)).toBe(true);
  });
  
  return actions;
};

// Async action test helpers
export const testAsyncAction = async (
  thunk,
  expectedActions,
  { dispatch = jest.fn(), getState = jest.fn(() => ({})) } = {}
) => {
  const result = await thunk(dispatch, getState);
  
  expectedActions.forEach((expectedAction, index) => {
    expect(dispatch).toHaveBeenNthCalledWith(index + 1, expectedAction);
  });
  
  return result;
};

// Redux middleware test helpers
export const createMockMiddleware = () => {
  const middleware = store => next => action => {
    middleware.actions.push(action);
    return next(action);
  };
  
  middleware.actions = [];
  middleware.reset = () => { middleware.actions = []; };
  
  return middleware;
};

// Store subscription test helpers
export const watchStore = (store, selector) => {
  const values = [];
  let previousValue = selector(store.getState());
  values.push(previousValue);
  
  const unsubscribe = store.subscribe(() => {
    const currentValue = selector(store.getState());
    if (currentValue !== previousValue) {
      values.push(currentValue);
      previousValue = currentValue;
    }
  });
  
  return {
    values,
    unsubscribe,
    getLatest: () => values[values.length - 1],
    getAll: () => [...values],
  };
};

// Common test scenarios
export const testScenarios = {
  // Test loading states
  async testLoadingStates(store, asyncAction) {
    const watcher = watchStore(store, state => state.loading);
    
    const promise = store.dispatch(asyncAction());
    
    // Should transition to loading
    expect(watcher.values).toContain(true);
    
    await promise;
    
    // Should transition back to not loading
    expect(watcher.getLatest()).toBe(false);
    
    watcher.unsubscribe();
  },
  
  // Test error handling
  async testErrorHandling(store, asyncAction, error) {
    const watcher = watchStore(store, state => state.error);
    
    await store.dispatch(asyncAction());
    
    expect(watcher.getLatest()).toEqual(error);
    
    watcher.unsubscribe();
  },
  
  // Test data fetching
  async testDataFetching(store, fetchAction, expectedData) {
    await store.dispatch(fetchAction());
    
    const state = store.getState();
    expect(state.items).toEqual(expectedData);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  },
};

// Mock state generators
export const generateMockKnowledgeItems = (count = 10) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `Knowledge Item ${i + 1}`,
    category: ['algebra', 'geometry', 'calculus'][i % 3],
    difficulty: ['easy', 'medium', 'hard'][i % 3],
    progress: Math.floor(Math.random() * 100),
    isCompleted: Math.random() > 0.5,
  }));
};

export const generateMockExamQuestions = (count = 10) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    question: `Question ${i + 1}`,
    options: ['A', 'B', 'C', 'D'].map(opt => `Option ${opt}`),
    correctAnswer: Math.floor(Math.random() * 4),
    category: 'algebra',
    difficulty: ['easy', 'medium', 'hard'][i % 3],
  }));
};

// Performance testing for Redux
export const measureStorePerformance = async (store, actions, iterations = 100) => {
  const times = [];
  
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    
    for (const action of actions) {
      store.dispatch(action);
    }
    
    const end = performance.now();
    times.push(end - start);
  }
  
  return {
    average: times.reduce((a, b) => a + b, 0) / times.length,
    min: Math.min(...times),
    max: Math.max(...times),
  };
};

// Export all utilities
export default {
  createTestStore,
  renderWithRedux,
  createMockAction,
  createMockAsyncThunk,
  buildKnowledgeProgressState,
  buildAuthState,
  buildExamState,
  testSelector,
  expectAction,
  expectActions,
  testAsyncAction,
  createMockMiddleware,
  watchStore,
  testScenarios,
  generateMockKnowledgeItems,
  generateMockExamQuestions,
  measureStorePerformance,
};