/**
 * Test Utilities and Helpers
 * Central location for all test utilities, custom renders, and helpers
 */

import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import knowledgeProgressReducer from '../redux/slices/knowledgeProgressSlice';

// Create a custom render that includes common providers
export function renderWithProviders(
  ui,
  {
    preloadedState = {},
    // Automatically create a store instance if no store was passed in
    store = configureStore({
      reducer: {
        knowledgeProgress: knowledgeProgressReducer,
      },
      preloadedState,
    }),
    route = '/',
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          {children}
        </MemoryRouter>
      </Provider>
    );
  }

  return {
    store,
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

// Mock data generators
export const createMockUser = (overrides = {}) => ({
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  roles: ['student'],
  created_at: new Date().toISOString(),
  ...overrides,
});

export const createMockFormula = (overrides = {}) => ({
  id: 1,
  title: 'Test Formula',
  description: 'Test description with $\\LaTeX$ math',
  category: 'algebra',
  difficulty: 'medium',
  tags: ['test'],
  ...overrides,
});

export const createMockExam = (overrides = {}) => ({
  id: 1,
  title: 'Test Exam',
  description: 'Test exam description',
  duration_minutes: 60,
  total_questions: 10,
  passing_score: 60,
  competition_name: 'AMC 8',
  ...overrides,
});

export const createMockProblem = (overrides = {}) => ({
  id: 1,
  question: 'What is 2 + 2?',
  options: ['3', '4', '5', '6'],
  correct_answer: '4',
  category: 'arithmetic',
  difficulty: 'easy',
  ...overrides,
});

// Wait utilities
export const waitForLoadingToFinish = () => {
  return new Promise(resolve => setTimeout(resolve, 0));
};

// Local storage mock helpers
export const mockLocalStorage = () => {
  const storage = {};
  
  return {
    getItem: (key) => storage[key] || null,
    setItem: (key, value) => {
      storage[key] = value.toString();
    },
    removeItem: (key) => {
      delete storage[key];
    },
    clear: () => {
      Object.keys(storage).forEach(key => delete storage[key]);
    },
    get length() {
      return Object.keys(storage).length;
    },
    key: (index) => {
      const keys = Object.keys(storage);
      return keys[index] || null;
    },
  };
};

// API mock helpers
export const createMockResponse = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
  text: async () => JSON.stringify(data),
});

// Form helpers
export const fillForm = async (container, formData) => {
  const { getByLabelText, getByRole } = container;
  
  for (const [field, value] of Object.entries(formData)) {
    const input = getByLabelText(new RegExp(field, 'i'));
    await userEvent.type(input, value);
  }
};

// Assertion helpers
export const expectToBeInDocument = (element) => {
  expect(element).toBeInTheDocument();
  expect(element).toBeVisible();
};

export const expectToHaveBeenCalledWithMatch = (mock, matcher) => {
  const calls = mock.mock.calls;
  const matched = calls.some(call => 
    JSON.stringify(call).includes(JSON.stringify(matcher))
  );
  expect(matched).toBe(true);
};

// Re-export commonly used testing library functions
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';

// Export render as default and as named export
export default renderWithProviders;