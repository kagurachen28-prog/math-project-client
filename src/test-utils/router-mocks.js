/**
 * Enhanced React Router DOM mocks for testing
 */

import React from 'react';

// Navigation tracking
let navigationHistory = [];
let currentLocation = {
  pathname: '/',
  search: '',
  hash: '',
  state: null,
  key: 'default'
};

// Mock navigate function
const mockNavigate = jest.fn((to, options = {}) => {
  const newLocation = typeof to === 'string' 
    ? { pathname: to, search: '', hash: '', state: options.state }
    : to;
    
  navigationHistory.push(newLocation);
  currentLocation = { ...currentLocation, ...newLocation };
  
  return Promise.resolve();
});

// Mock hooks
export const useNavigate = () => mockNavigate;

export const useLocation = () => currentLocation;

export const useParams = () => {
  const pathname = currentLocation.pathname;
  const params = {};
  
  // Simple param extraction (e.g., /users/:id -> /users/123)
  const pathParts = pathname.split('/');
  if (pathParts.includes('formulas') && pathParts.length > 2) {
    params.category = pathParts[2];
  }
  if (pathParts.includes('exams') && pathParts.length > 3) {
    params.type = pathParts[2];
    params.id = pathParts[3];
  }
  
  return params;
};

export const useSearchParams = () => {
  const [searchParams, setSearchParams] = React.useState(
    new URLSearchParams(currentLocation.search)
  );
  
  const updateSearchParams = (updater) => {
    const newParams = typeof updater === 'function' 
      ? updater(searchParams)
      : updater;
      
    currentLocation.search = newParams.toString();
    setSearchParams(new URLSearchParams(currentLocation.search));
  };
  
  return [searchParams, updateSearchParams];
};

export const useRouteMatch = (path) => {
  const pathname = currentLocation.pathname;
  
  if (typeof path === 'string') {
    return pathname.startsWith(path) ? { path, url: pathname, params: {} } : null;
  }
  
  return null;
};

// Mock components
export const Link = ({ to, children, ...props }) => {
  const handleClick = (e) => {
    e.preventDefault();
    mockNavigate(to);
    if (props.onClick) props.onClick(e);
  };
  
  return (
    <a href={typeof to === 'string' ? to : to.pathname} onClick={handleClick} {...props}>
      {children}
    </a>
  );
};

export const NavLink = ({ to, children, className, activeClassName = 'active', ...props }) => {
  const isActive = currentLocation.pathname === (typeof to === 'string' ? to : to.pathname);
  const finalClassName = isActive && activeClassName 
    ? `${className || ''} ${activeClassName}`.trim()
    : className;
    
  return (
    <Link to={to} className={finalClassName} {...props}>
      {children}
    </Link>
  );
};

export const Navigate = ({ to, replace, state }) => {
  React.useEffect(() => {
    mockNavigate(to, { replace, state });
  }, [to, replace, state]);
  
  return null;
};

export const Outlet = ({ context }) => {
  return <div data-testid="outlet">{context?.outlet || 'Outlet'}</div>;
};

// Memory Router for testing
export const MemoryRouter = ({ children, initialEntries = ['/'], initialIndex = 0 }) => {
  React.useEffect(() => {
    if (initialEntries[initialIndex]) {
      currentLocation = typeof initialEntries[initialIndex] === 'string'
        ? { pathname: initialEntries[initialIndex], search: '', hash: '', state: null }
        : initialEntries[initialIndex];
    }
  }, []);
  
  return <>{children}</>;
};

export const BrowserRouter = ({ children }) => children;
export const HashRouter = ({ children }) => children;

// Route components
export const Routes = ({ children }) => <div data-testid="routes">{children}</div>;

export const Route = ({ element }) => element;

// Test utilities
export const createMockNavigate = () => {
  const navigate = jest.fn();
  navigate.mockImplementation((to, options) => {
    navigationHistory.push({ to, options });
  });
  return navigate;
};

export const resetNavigationMocks = () => {
  mockNavigate.mockClear();
  navigationHistory = [];
  currentLocation = {
    pathname: '/',
    search: '',
    hash: '',
    state: null,
    key: 'default'
  };
};

export const getNavigationHistory = () => [...navigationHistory];

export const getCurrentLocation = () => ({ ...currentLocation });

export const setCurrentLocation = (location) => {
  currentLocation = { ...currentLocation, ...location };
};

// Export all mocks
export default {
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
  useRouteMatch,
  Link,
  NavLink,
  Navigate,
  Outlet,
  MemoryRouter,
  BrowserRouter,
  HashRouter,
  Routes,
  Route,
  createMockNavigate,
  resetNavigationMocks,
  getNavigationHistory,
  getCurrentLocation,
  setCurrentLocation,
  // Also export the navigate function for direct access
  navigate: mockNavigate
};