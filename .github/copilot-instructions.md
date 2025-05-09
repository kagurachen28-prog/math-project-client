# Copilot Instructions for Math Project

## Project Structure Guidelines
- Follow the established folder structure: components, pages, api, i18n, utils
- Place debug utilities in the `src/components/debug` directory
- Keep formula rendering utilities in `src/components/FormulaUtils.jsx`
- Follow the page organization pattern with top-level directories in pages folder

## Ant Design Implementation Specifics
- Use Ant Design's ProComponents (`ProTable`, `ProCard`, `PageContainer`) for admin and data display interfaces
- Implement responsive layouts using `<Row>` and `<Col>` components with appropriate spans
- Use the following size options for components:
  - Cards: `size="small"` for compact views, default for detailed views
  - Buttons: `size="small"` for card extras and toolbar items
  - Form elements: default size for main forms, small for filters
- Apply consistent styling for containers:
  ```jsx
  style={{ marginBottom: 8, /* other properties */ }}
  bodyStyle={{ padding: 8 /* consistent padding */ }}
  ```
- Use Drawer components with standardized widths (600px for detail views, 800px for complex forms)

## LaTeX and Math Content Handling
- Use the `renderFormula` utility function for all LaTeX content
- Pre-render formulas where possible to optimize performance
- Support multiple LaTeX delimiter formats ($, $$, \[, \], etc.)
- Handle various content structure types:
  - Direct string content
  - Nested objects with content/text fields
  - Arrays of formulas
- Use appropriate fallbacks for parsing complex formula structures
- Store rendered formulas in state to avoid repeated rendering
- Add loading states during formula rendering
- Display mathematical content using `dangerouslySetInnerHTML` after safe processing

## UI Patterns
- Implement card-based interfaces for content display
- Use tabs for organizing different view modes (compact, categorized, detailed)
- Provide toggle features for viewing raw vs rendered content
- Implement consistent view options using i18n translations:
  ```jsx
  <TabPane tab={t('components.viewModes.compact')} key="compact">
  ```
- Follow established patterns for loading states:
  ```jsx
  {loadingStates[id] ? <Spin size="small" /> : <Content />}
  ```

## Internationalization
- Never hard-code string literals in components
- Always place all text strings in the i18n translation files
- Use the `useI18n` hook to access translations
- Group translations by component or feature
- Maintain consistent terminology across languages

## Code Style Specifics
- Use destructuring for props and hooks: `const { locale } = useI18n()`
- Use functional components with hooks exclusively
- Use the specific pattern for effect handlers:
  ```jsx
  useEffect(() => {
    if (condition) {
      asyncFunction();
    }
  }, [dependencies]);
  ```
- Format JSX with consistent indentation (2 spaces)
- Use object spread for state updates with nested properties
- Use array/object destructuring for cleaner code
- Use template strings for dynamic content
- For files which larger than 100 lines, think aboue how to split into small files

## Performance Considerations
- Implement virtualization for long lists
- Use pagination for data fetching (limit/offset pattern)
- Implement both client-side and server-side pagination where appropriate
- Memoize expensive calculations or rendering
- Use proper loading states during asynchronous operations
- Optimize re-renders with appropriate dependency arrays
- Batch state updates where possible
- Pre-render content that requires heavy processing (like LaTeX formulas)
- Use React.memo for components that receive the same props frequently
- Lazy load components that aren't needed for initial rendering

## API Communication
- Always use schema validation for API requests and responses
- Look for corresponding schema files in the `schemas/` directory to verify data
- Use try/catch blocks for all API calls with proper error handling
- Implement data caching strategies where appropriate
- Follow established patterns for loading and error states
- Use consistent approach for handling API errors:
  ```jsx
  try {
    const response = await apiCall(data);
    // Process response
  } catch (error) {
    handleApiError(error);
  }
  ```
- Validate data against schemas before sending to the server
- Validate responses against schemas after receiving from the server
