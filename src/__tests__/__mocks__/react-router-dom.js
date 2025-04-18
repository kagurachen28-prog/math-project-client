// Mock for react-router-dom
// This file provides mock implementations for React Router functionality
import React from 'react';

// Create a mock navigate function that can be tracked in tests
const mockNavigate = jest.fn();

// Export a function to get the mock navigate function
export const getMockNavigate = () => mockNavigate;

// Mock other react-router-dom exports that might be needed
export const useNavigate = () => mockNavigate;
export const useLocation = jest.fn(() => ({
  pathname: '/mock-path',
  search: '',
  hash: '',
  state: null
}));
export const useParams = jest.fn(() => ({}));
export const useRouteMatch = jest.fn(() => ({ path: '/mock-path', url: '/mock-path' }));
export const Link = ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>;
export const Routes = ({ children }) => <div data-testid="mock-routes">{children}</div>;
export const Route = ({ path, element }) => <div data-testid="mock-route" data-path={path}>{element}</div>;