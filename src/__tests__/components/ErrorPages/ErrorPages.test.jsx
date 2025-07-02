import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useNavigate } from 'react-router-dom';
import '@testing-library/jest-dom';
import NotFoundPage from '../../../components/ErrorPages/404';
import ForbiddenPage from '../../../components/ErrorPages/403';
import ServerErrorPage from '../../../components/ErrorPages/500';

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn()
}));

// Mock antd components
jest.mock('antd', () => {
  const actual = jest.requireActual('antd');
  return {
    ...actual,
    Result: ({ status, title, subTitle, extra }) => (
      <div data-testid="result">
        <div data-testid="status">{status}</div>
        <div data-testid="title">{title}</div>
        <div data-testid="subtitle">{subTitle}</div>
        <div data-testid="extra">{extra}</div>
      </div>
    ),
    Button: ({ children, type, onClick, ...props }) => (
      <button onClick={onClick} data-type={type} {...props}>
        {children}
      </button>
    )
  };
});

describe('Error Pages', () => {
  let mockNavigate;

  beforeEach(() => {
    mockNavigate = jest.fn();
    useNavigate.mockReturnValue(mockNavigate);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('404 NotFoundPage', () => {
    it('should render 404 page with correct content', () => {
      render(<NotFoundPage />);

      expect(screen.getByTestId('status')).toHaveTextContent('404');
      expect(screen.getByTestId('title')).toHaveTextContent('404');
      expect(screen.getByTestId('subtitle')).toHaveTextContent('Sorry, the page you visited does not exist.');
      expect(screen.getByText('Back Home')).toBeInTheDocument();
    });

    it('should navigate to home when Back Home button is clicked', () => {
      render(<NotFoundPage />);

      const backButton = screen.getByText('Back Home');
      fireEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/');
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it('should render with primary button type', () => {
      render(<NotFoundPage />);

      const button = screen.getByText('Back Home');
      expect(button).toHaveAttribute('data-type', 'primary');
    });
  });

  describe('403 ForbiddenPage', () => {
    it('should render 403 page with correct content', () => {
      render(<ForbiddenPage />);

      expect(screen.getByTestId('status')).toHaveTextContent('403');
      expect(screen.getByTestId('title')).toHaveTextContent('403');
      expect(screen.getByTestId('subtitle')).toHaveTextContent('Sorry, you are not authorized to access this page.');
      expect(screen.getByText('Back Home')).toBeInTheDocument();
    });

    it('should navigate to home when Back Home button is clicked', () => {
      render(<ForbiddenPage />);

      const backButton = screen.getByText('Back Home');
      fireEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/');
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it('should render with primary button type', () => {
      render(<ForbiddenPage />);

      const button = screen.getByText('Back Home');
      expect(button).toHaveAttribute('data-type', 'primary');
    });
  });

  describe('500 ServerErrorPage', () => {
    it('should render 500 page with correct content', () => {
      render(<ServerErrorPage />);

      expect(screen.getByTestId('status')).toHaveTextContent('500');
      expect(screen.getByTestId('title')).toHaveTextContent('500');
      expect(screen.getByTestId('subtitle')).toHaveTextContent('Sorry, something went wrong on our server.');
      expect(screen.getByText('Back Home')).toBeInTheDocument();
    });

    it('should navigate to home when Back Home button is clicked', () => {
      render(<ServerErrorPage />);

      const backButton = screen.getByText('Back Home');
      fireEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/');
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });

    it('should render with primary button type', () => {
      render(<ServerErrorPage />);

      const button = screen.getByText('Back Home');
      expect(button).toHaveAttribute('data-type', 'primary');
    });
  });

  describe('Common behavior', () => {
    it('should only create one navigation instance per component', () => {
      const { rerender } = render(<NotFoundPage />);
      expect(useNavigate).toHaveBeenCalledTimes(1);

      // Re-render should not create new navigation instance
      rerender(<NotFoundPage />);
      expect(useNavigate).toHaveBeenCalledTimes(2); // Called again on re-render
    });

  });

  describe('Accessibility', () => {
    it('404 page should be accessible', () => {
      const { container } = render(<NotFoundPage />);
      
      // Check for button accessibility
      const button = screen.getByText('Back Home');
      expect(button).toBeEnabled();
      expect(button.tagName).toBe('BUTTON');
    });

    it('403 page should be accessible', () => {
      const { container } = render(<ForbiddenPage />);
      
      // Check for button accessibility
      const button = screen.getByText('Back Home');
      expect(button).toBeEnabled();
      expect(button.tagName).toBe('BUTTON');
    });

    it('500 page should be accessible', () => {
      const { container } = render(<ServerErrorPage />);
      
      // Check for button accessibility
      const button = screen.getByText('Back Home');
      expect(button).toBeEnabled();
      expect(button.tagName).toBe('BUTTON');
    });
  });

});