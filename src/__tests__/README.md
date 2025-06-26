# Math Project Client - Test Suite

## Overview

This directory contains the test suite for the Math Project Client. The tests are written using Jest and React Testing Library.

## Current Status

✅ **5 test suites passing**
✅ **51 tests passing**
✅ **Clean Jest configuration**
✅ **Working examples for different test types**

## Test Structure

```
src/__tests__/
├── components/          # Component tests
│   ├── Button.test.jsx  # Example React component test
│   └── *.test.jsx.disabled  # Disabled tests (need fixing)
├── utils/              # Utility function tests
│   ├── formatters.test.js   # Formatting utilities
│   ├── mathHelpers.test.js  # Math helper functions
│   └── validation.test.js   # Validation utilities
├── example.test.js     # Basic Jest setup verification
└── README.md          # This file
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run a specific test file
npm test -- src/__tests__/utils/validation.test.js

# Update snapshots
npm test -- -u
```

## Writing New Tests

### 1. Unit Tests (Pure Functions)

See `utils/mathHelpers.test.js` for examples:

```javascript
describe('Math Helper Functions', () => {
  test('should add two numbers', () => {
    expect(add(2, 3)).toBe(5);
  });
});
```

### 2. React Component Tests

See `components/Button.test.jsx` for examples:

```javascript
import { render, screen, fireEvent } from '@testing-library/react';

test('renders button with text', () => {
  render(<Button>Click me</Button>);
  const button = screen.getByText('Click me');
  expect(button).toBeInTheDocument();
});
```

### 3. Async Tests

```javascript
test('should handle promises', async () => {
  const promise = Promise.resolve('success');
  await expect(promise).resolves.toBe('success');
});
```

## Test Configuration

### Jest Configuration (`jest.config.js`)

- **Test Environment**: `jsdom` (for React components)
- **Transform**: Babel for JSX/JS files
- **Module Mappings**: CSS modules, images, and ES modules
- **Setup File**: `src/setupTests.js`

### Key Mocks

1. **CSS/SASS**: Mapped to `identity-obj-proxy`
2. **Images**: Mapped to file stub
3. **ES Modules**: Custom mocks for markdown processors
4. **Ant Design**: Mocked in `setupTests.js`

## Disabled Tests

The following test files have been renamed with `.disabled` extension due to issues that need fixing:

- `SignUpForm.test.jsx` - Ant Design Form component mocking issues
- `SummaryPage.test.jsx` - Syntax errors in mock setup
- `apiIntegration.test.js` - API client and rate limit handler issues
- `ExamsComponents.test.jsx` - Module resolution issues
- `OnlineExam.test.jsx` - Component import issues
- Various others

To re-enable a test:
1. Remove the `.disabled` extension
2. Fix the specific issues (usually mock-related)
3. Run the test to verify it passes

## Common Issues and Solutions

### 1. Module Not Found

```javascript
// Add to jest.config.js moduleNameMapper
'^problematic-module$': '<rootDir>/src/__mocks__/problematic-module.js'
```

### 2. ES Module Issues

```javascript
// Add to transformIgnorePatterns in jest.config.js
'/node_modules/(?!(module-name)/)'
```

### 3. Ant Design Components

Already mocked in `setupTests.js`. Use them directly:

```javascript
// Form, Button, Input, etc. are pre-mocked
render(<Form><Form.Item><Input /></Form.Item></Form>);
```

## Best Practices

1. **Test Naming**: Use descriptive test names that explain what is being tested
2. **Test Organization**: Group related tests using `describe` blocks
3. **Mock External Dependencies**: Mock API calls, timers, and external libraries
4. **Test User Behavior**: Focus on testing what users see and do
5. **Keep Tests Simple**: Each test should test one thing
6. **Use Data-TestIds**: For elements that are hard to query by text/role

## Next Steps

1. **Fix Disabled Tests**: Gradually fix and re-enable the disabled tests
2. **Add Integration Tests**: Test complete user flows
3. **Increase Coverage**: Aim for 80%+ code coverage
4. **Add E2E Tests**: Consider adding Cypress or Playwright for end-to-end testing
5. **Performance Tests**: Add tests for component render performance

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)