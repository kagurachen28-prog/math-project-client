# Guide to Enable Disabled Tests

## Overview

This guide provides step-by-step instructions for enabling the 12 disabled test files and improving test coverage.

## Current Disabled Tests

### 1. schemaValidation.test.js (Priority: HIGH)
**Issues:**
- Missing schema imports
- Mock data needs updating

**Fix Steps:**
1. Import schema files from `src/schemas/`
2. Update test data to match current schema structure
3. Mock `ajv` if needed

**Expected Coverage Impact:** +5-10%

### 2. apiIntegration.test.js (Priority: HIGH)
**Issues:**
- Rate limit handler import issues
- API client mocking needed

**Fix Steps:**
1. Mock `src/utils/rateLimitHandler.jsx`
2. Mock `axios` properly
3. Add mock responses for API calls

**Expected Coverage Impact:** +10-15%

### 3. LaTeXRendering.test.js (Priority: MEDIUM)
**Issues:**
- Markdown processor dependencies
- KaTeX rendering mocks

**Fix Steps:**
1. Mock unified and related packages
2. Create snapshot tests for rendered output
3. Test error cases

**Expected Coverage Impact:** +3-5%

### 4. SignUpForm.test.jsx (Priority: MEDIUM)
**Issues:**
- Ant Design Form component mocking
- Form validation testing

**Fix Steps:**
1. Use the mocked Form from setupTests.js
2. Test form submission
3. Test validation rules

**Expected Coverage Impact:** +5-7%

### 5. FormulaUtils.test.jsx (Priority: HIGH)
**Issues:**
- ES module imports
- Complex rendering logic

**Fix Steps:**
1. Update mocks for unist-util-visit
2. Test formula parsing
3. Test rendering edge cases

**Expected Coverage Impact:** +8-12%

### 6. KnowledgePointsI18n.test.jsx (Priority: MEDIUM)
**Issues:**
- i18n setup
- Component dependencies

**Fix Steps:**
1. Mock i18n provider
2. Test language switching
3. Test translation fallbacks

**Expected Coverage Impact:** +4-6%

### 7. ExamsComponents.test.jsx (Priority: LOW)
**Issues:**
- LoadingSpinner import
- Complex component structure

**Fix Steps:**
1. Fix import paths
2. Mock child components
3. Test user interactions

**Expected Coverage Impact:** +6-8%

### 8. OnlineExam.test.jsx (Priority: LOW)
**Issues:**
- Multiple component dependencies
- Timer functionality

**Fix Steps:**
1. Mock timer functions
2. Test exam flow
3. Test submission logic

**Expected Coverage Impact:** +8-10%

### 9. SummaryPage.test.jsx (Priority: LOW)
**Issues:**
- Syntax errors in mocks
- Chart component mocking

**Fix Steps:**
1. Fix mock syntax
2. Mock @ant-design/plots
3. Test data aggregation

**Expected Coverage Impact:** +5-7%

## Step-by-Step Process

### Week 1: Quick Wins
1. **Enable schemaValidation.test.js**
   ```bash
   mv src/__tests__/schemaValidation.test.js.disabled src/__tests__/schemaValidation.test.js
   # Fix imports and run
   npm test -- src/__tests__/schemaValidation.test.js
   ```

2. **Enable apiIntegration.test.js**
   ```bash
   mv src/__tests__/apiIntegration.test.js.disabled src/__tests__/apiIntegration.test.js
   # Add mocks and run
   npm test -- src/__tests__/apiIntegration.test.js
   ```

### Week 2: Component Tests
3. **Enable SignUpForm.test.jsx**
   - Fix Form mocking
   - Test user interactions

4. **Enable FormulaUtils.test.jsx**
   - Update markdown mocks
   - Test rendering logic

### Week 3: Complex Components
5. **Enable remaining component tests**
   - Fix one test file per day
   - Update mocks as needed

## Mock Templates

### API Mock Template
```javascript
// src/__mocks__/apiClient.js
export default {
  get: jest.fn(() => Promise.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
  put: jest.fn(() => Promise.resolve({ data: {} })),
  delete: jest.fn(() => Promise.resolve({ data: {} })),
};
```

### Component Mock Template
```javascript
// Mock complex component
jest.mock('../components/ComplexComponent', () => ({
  __esModule: true,
  default: ({ children, ...props }) => (
    <div data-testid="complex-component" {...props}>
      {children}
    </div>
  ),
}));
```

### Form Mock Template
```javascript
// Test Ant Design Form
const mockForm = {
  getFieldDecorator: jest.fn((field, options) => (component) => component),
  validateFields: jest.fn((cb) => cb(null, { field: 'value' })),
  resetFields: jest.fn(),
};
```

## Coverage Tracking

### Daily Tasks
1. Run coverage report: `npm run test:coverage:report`
2. Check dashboard: `npm run test:coverage:dashboard`
3. Update progress in this document

### Weekly Goals
- Week 1: 0% → 20% coverage
- Week 2: 20% → 40% coverage
- Week 3: 40% → 60% coverage
- Week 4: 60% → 75% coverage

## Common Issues & Solutions

### Issue: "Cannot find module"
**Solution:** Check import paths and add to moduleNameMapper in jest.config.js

### Issue: "Unexpected token"
**Solution:** Add module to transformIgnorePatterns

### Issue: "React Hook Error"
**Solution:** Ensure React versions match between dependencies

### Issue: "Timeout"
**Solution:** Increase timeout or mock async operations

## Progress Tracker

| Test File | Status | Coverage Impact | Notes |
|-----------|--------|-----------------|-------|
| schemaValidation.test.js | 🔴 Disabled | +5-10% | Ready to enable |
| apiIntegration.test.js | 🔴 Disabled | +10-15% | Needs mocks |
| LaTeXRendering.test.js | 🔴 Disabled | +3-5% | Complex mocks |
| SignUpForm.test.jsx | 🔴 Disabled | +5-7% | Form mocking |
| FormulaUtils.test.jsx | 🔴 Disabled | +8-12% | High priority |
| KnowledgePointsI18n.test.jsx | 🔴 Disabled | +4-6% | i18n setup |
| ExamsComponents.test.jsx | 🔴 Disabled | +6-8% | Import fixes |
| OnlineExam.test.jsx | 🔴 Disabled | +8-10% | Complex |
| SummaryPage.test.jsx | 🔴 Disabled | +5-7% | Syntax fixes |

## Next Actions

1. **Immediate (Today)**
   - Enable schemaValidation.test.js
   - Run coverage report
   - Update dashboard

2. **This Week**
   - Enable 3-4 test files
   - Reach 20% coverage
   - Document patterns

3. **This Month**
   - Enable all test files
   - Add new tests
   - Reach 60%+ coverage