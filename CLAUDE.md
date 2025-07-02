# Claude Development Notes

## Recent Changes (2025-07-02)

### SummaryPage Test Fixes
Fixed React act() warnings in SummaryPage tests by:

#### Changes Made:
1. Wrapped all render calls in `act()` to handle async state updates
2. Added comprehensive localStorage mocks for userId, authToken, and user_roles
3. Mocked fetch API calls for user progress and dashboard endpoints
4. Added afterEach cleanup to restore mocks

#### Key Fixes:
- All async operations now properly wrapped in act()
- Mock data provided for API endpoints to prevent network calls
- Console errors for missing auth are expected in the auth test case
- Tests now pass without act() warnings

## Previous Changes (2025-07-02)

### Unified Header Implementation
Created a consistent header design across the application to fix inconsistencies between login and main pages.

#### Files Modified:
- `src/components/common/UnifiedHeader.jsx` - New unified header component
- `src/components/common/UnifiedHeader.css` - Styling for the header
- `src/components/common/__tests__/UnifiedHeader.test.jsx` - Comprehensive unit tests
- `src/pages/auth/Login.jsx` - Updated to use UnifiedHeader
- `src/setupTests.js` - Added window.matchMedia mock and updated antd mocks
- `vite.config.js` - Fixed source-map module issues

#### Key Features:
- Consistent design with SettingsDropdown (language, theme, dark mode)
- Configurable props: showLogo, title, showUserInfo, extra
- User authentication integration with avatar and dropdown menu
- Responsive design (hides username on mobile)
- Dark mode support
- Full test coverage (24 passing tests)

### Build Configuration Fix
Resolved "exports is not defined" error by:
- Adding `source-map` and `source-map-js` to Vite's optimizeDeps.include
- Removing them from optimizeDeps.exclude

## Important Commands

### Testing
```bash
npm test                                    # Run all tests
npm test -- --coverage                      # Run with coverage report
npm test -- path/to/test.jsx               # Run specific test
```

### Linting and Type Checking
```bash
npm run lint                               # Run ESLint
npm run typecheck                          # Run TypeScript checks (if configured)
```

### Building
```bash
npm run build                              # Production build
npm start                                  # Development server
```

## Known Issues

1. **Test Coverage**: Some tests in SummaryPage and OnlineExam have failures unrelated to the header changes
2. **Large Bundle Size**: Build shows warnings about chunks larger than 500KB - consider code splitting
3. **Missing Lint/Typecheck Scripts**: These commands are not configured in package.json

## Development Guidelines

### Component Structure
- Use functional components with hooks
- Implement proper prop validation
- Include comprehensive unit tests
- Follow existing code style (2 spaces, single quotes)

### State Management
- Global auth state via AuthContext
- Theme state via ThemeContext  
- Component-specific state with useState
- API calls through dedicated service files

### Testing Best Practices
- Mock external dependencies (antd, react-router-dom, etc.)
- Test user interactions and edge cases
- Maintain test isolation
- Use data-testid for reliable element selection

### CSS Organization
- Component-specific CSS files alongside components
- Support for dark mode using data-theme attribute
- Responsive design with mobile-first approach
- Use CSS variables for theming when possible

## Future Improvements

1. **Add ESLint and Prettier configuration** for consistent code style
2. **Implement code splitting** to reduce bundle size
3. **Add integration tests** for critical user flows
4. **Improve test coverage** to at least 80%
5. **Add TypeScript** for better type safety
6. **Document API endpoints** used by the frontend
7. **Create a style guide** for consistent UI/UX

## Dependencies to Watch

- `antd`: Currently using v5.x - check for breaking changes on updates
- `vite`: Using v6.x - monitor for configuration changes
- `react`: Using v19.x - ensure compatibility with libraries

---
Last updated: 2025-07-02