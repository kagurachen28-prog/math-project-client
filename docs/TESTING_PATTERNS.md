# Testing Patterns and Best Practices

## Overview

This guide documents the testing patterns, utilities, and best practices for the Math Project client application.

## Test Structure

```
src/
├── __tests__/              # Test files organized by type
│   ├── components/         # Component tests
│   ├── utils/              # Utility function tests
│   ├── integration/        # Integration tests
│   └── e2e/               # End-to-end tests
├── test-utils/            # Testing utilities and helpers
│   ├── index.js           # Main test utilities
│   ├── antd-mocks.js      # Ant Design component mocks
│   └── mock-helpers.js    # Common mock scenarios
└── setupTests.js          # Global test setup
```

## Testing Utilities

### 1. Enhanced Render Function

Use `renderWithProviders` for components that need Redux/Router:

```javascript
import { renderWithProviders, screen } from '@/test-utils';

test('renders with providers', () => {
  renderWithProviders(<MyComponent />, {
    preloadedState: { user: { name: 'Test' } },
    route: '/dashboard'
  });
  
  expect(screen.getByText('Test')).toBeInTheDocument();
});
```

### 2. Mock Data Generators

Use generators for consistent test data:

```javascript
import { createMockUser, createMockFormula } from '@/test-utils';

const user = createMockUser({ username: 'custom' });
const formula = createMockFormula({ category: 'geometry' });
```

### 3. API Mocking

Use predefined mock responses:

```javascript
import { mockApiResponses } from '@/test-utils/mock-helpers';
import axios from 'axios';

jest.mocked(axios.get).mockResolvedValue(
  mockApiResponses.knowledgePoints.success
);
```

## Component Testing Patterns

### 1. Basic Component Test

```javascript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyComponent from './MyComponent';

describe('MyComponent', () => {
  test('renders and handles click', async () => {
    const handleClick = jest.fn();
    render(<MyComponent onClick={handleClick} />);
    
    const button = screen.getByRole('button');
    await userEvent.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### 2. Form Testing

```javascript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { message } from 'antd';
import LoginForm from './LoginForm';

test('submits form with valid data', async () => {
  const onSubmit = jest.fn();
  render(<LoginForm onSubmit={onSubmit} />);
  
  // Fill form
  await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'password123');
  
  // Submit
  await userEvent.click(screen.getByRole('button', { name: /submit/i }));
  
  await waitFor(() => {
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123'
    });
  });
});
```

### 3. Async Component Testing

```javascript
import { renderWithProviders, screen, waitFor } from '@/test-utils';
import { mockApiResponses } from '@/test-utils/mock-helpers';
import axios from 'axios';
import FormulaList from './FormulaList';

test('loads and displays formulas', async () => {
  jest.mocked(axios.get).mockResolvedValue(
    mockApiResponses.knowledgePoints.success
  );
  
  renderWithProviders(<FormulaList />);
  
  // Loading state
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  
  // Loaded state
  await waitFor(() => {
    expect(screen.getByText('Quadratic Formula')).toBeInTheDocument();
    expect(screen.getByText('Pythagorean Theorem')).toBeInTheDocument();
  });
});
```

### 4. Error Handling

```javascript
test('handles API errors gracefully', async () => {
  jest.mocked(axios.get).mockRejectedValue(
    new Error('Network error')
  );
  
  renderWithProviders(<FormulaList />);
  
  await waitFor(() => {
    expect(screen.getByText(/error loading formulas/i)).toBeInTheDocument();
  });
  
  expect(message.error).toHaveBeenCalledWith(
    expect.stringContaining('Failed to load')
  );
});
```

## Service/Utility Testing Patterns

### 1. Pure Functions

```javascript
import { formatCurrency, validateEmail } from '@/utils';

describe('formatCurrency', () => {
  test('formats positive amounts', () => {
    expect(formatCurrency(1234.56)).toBe('$1,234.56');
  });
  
  test('formats negative amounts', () => {
    expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
  });
});
```

### 2. Async Services

```javascript
import KnowledgeService from '@/api/KnowledgeService';
import axios from 'axios';

describe('KnowledgeService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('fetches knowledge points', async () => {
    const mockData = { knowledge_points: [] };
    jest.mocked(axios.get).mockResolvedValue({ data: mockData });
    
    const result = await KnowledgeService.getKnowledgePoints('algebra');
    
    expect(axios.get).toHaveBeenCalledWith(
      expect.stringContaining('/knowledge/algebra')
    );
    expect(result).toBe(mockData.knowledge_points);
  });
});
```

## Integration Testing Patterns

### 1. User Flow Testing

```javascript
import { renderWithProviders, screen, waitFor } from '@/test-utils';
import userEvent from '@testing-library/user-event';
import App from './App';

test('complete login flow', async () => {
  const { store } = renderWithProviders(<App />, { route: '/login' });
  
  // Fill login form
  await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'password');
  await userEvent.click(screen.getByRole('button', { name: /login/i }));
  
  // Should redirect to dashboard
  await waitFor(() => {
    expect(screen.getByText(/welcome/i)).toBeInTheDocument();
  });
  
  // Check store state
  expect(store.getState().auth.isAuthenticated).toBe(true);
});
```

### 2. Component Integration

```javascript
test('formula page with search and filter', async () => {
  renderWithProviders(<FormulaPage />);
  
  // Wait for initial load
  await waitFor(() => {
    expect(screen.getAllByRole('article')).toHaveLength(10);
  });
  
  // Search
  await userEvent.type(screen.getByPlaceholderText(/search/i), 'quadratic');
  
  await waitFor(() => {
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
  
  // Filter
  await userEvent.selectOptions(screen.getByLabelText(/difficulty/i), 'easy');
  
  await waitFor(() => {
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
});
```

## Mocking Strategies

### 1. Module Mocks

```javascript
// __mocks__/axios.js
export default {
  create: jest.fn(() => axios),
  get: jest.fn(() => Promise.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
  // ... other methods
};
```

### 2. Component Mocks

```javascript
// __mocks__/ComplexComponent.js
export default function ComplexComponent({ children }) {
  return <div data-testid="complex-component-mock">{children}</div>;
}
```

### 3. Hook Mocks

```javascript
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 1, name: 'Test User' },
    isAuthenticated: true,
    login: jest.fn(),
    logout: jest.fn(),
  }),
}));
```

## Common Pitfalls and Solutions

### 1. Async State Updates

**Problem**: Test fails with "not wrapped in act()" warning

**Solution**: Use `waitFor` or `findBy` queries
```javascript
// Bad
expect(screen.getByText('Loaded')).toBeInTheDocument();

// Good
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument();
});

// Also good
const element = await screen.findByText('Loaded');
expect(element).toBeInTheDocument();
```

### 2. Timer-based Code

**Problem**: Tests are slow due to setTimeout/setInterval

**Solution**: Use fake timers
```javascript
jest.useFakeTimers();

test('shows notification after delay', () => {
  render(<DelayedNotification />);
  
  // Fast-forward time
  jest.advanceTimersByTime(3000);
  
  expect(screen.getByText('Notification')).toBeInTheDocument();
});

jest.useRealTimers();
```

### 3. Redux State

**Problem**: Component doesn't update with store changes

**Solution**: Use proper provider setup
```javascript
const { store } = renderWithProviders(<Component />);

// Dispatch action
store.dispatch(someAction());

// Wait for component update
await waitFor(() => {
  expect(screen.getByText('Updated')).toBeInTheDocument();
});
```

## Performance Testing

### 1. Render Performance

```javascript
test('renders large list efficiently', () => {
  const items = Array.from({ length: 1000 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
  }));
  
  const { rerender } = render(<LargeList items={items} />);
  
  // Measure re-render time
  const start = performance.now();
  rerender(<LargeList items={items} />);
  const end = performance.now();
  
  expect(end - start).toBeLessThan(100); // Should re-render in < 100ms
});
```

### 2. Memory Leaks

```javascript
test('cleans up properly on unmount', () => {
  const { unmount } = render(<ComponentWithSubscription />);
  
  const unsubscribe = jest.fn();
  
  unmount();
  
  expect(unsubscribe).toHaveBeenCalled();
});
```

## Debugging Tips

### 1. Debug Output

```javascript
import { screen, debug } from '@testing-library/react';

test('debug example', () => {
  render(<Component />);
  
  // Print entire DOM
  screen.debug();
  
  // Print specific element
  screen.debug(screen.getByRole('button'));
});
```

### 2. Logging Renders

```javascript
test('tracks renders', () => {
  const renderSpy = jest.fn();
  
  function TestComponent() {
    renderSpy();
    return <div>Test</div>;
  }
  
  const { rerender } = render(<TestComponent prop="1" />);
  expect(renderSpy).toHaveBeenCalledTimes(1);
  
  rerender(<TestComponent prop="2" />);
  expect(renderSpy).toHaveBeenCalledTimes(2);
});
```

### 3. Console Logs

```javascript
// Temporarily enable console logs for debugging
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation((...args) => {
    process.stdout.write(args.join(' ') + '\n');
  });
});
```

## Best Practices Checklist

- ✅ Use semantic queries (getByRole, getByLabelText)
- ✅ Test user behavior, not implementation details
- ✅ Keep tests focused and isolated
- ✅ Use descriptive test names
- ✅ Mock external dependencies
- ✅ Test error states and edge cases
- ✅ Clean up after tests (timers, mocks, etc.)
- ✅ Use data-testid sparingly
- ✅ Prefer userEvent over fireEvent
- ✅ Test accessibility features

## Resources

- [Testing Library Documentation](https://testing-library.com/)
- [Jest Documentation](https://jestjs.io/)
- [React Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [Ant Design Testing](https://ant.design/docs/react/testing)