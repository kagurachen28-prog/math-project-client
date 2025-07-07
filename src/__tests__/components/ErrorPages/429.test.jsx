import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter, Routes, Route } from 'react-router-dom';
import TooManyRequestsPage from '../../../components/ErrorPages/429';

// Mock useCountdown hook
jest.mock('../../../components/ErrorPages/useCountdown', () => ({
  __esModule: true,
  default: jest.fn((initialSeconds = 60) => ({
    seconds: initialSeconds,
    isFinished: false,
    reset: jest.fn(),
    pause: jest.fn(),
    resume: jest.fn()
  }))
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('TooManyRequestsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete global.window.location;
    global.window = Object.create(window);
    global.window.location = {
      reload: jest.fn(),
      href: ''
    };
  });

  it('should render 429 error page with correct title and message', () => {
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('429')).toBeInTheDocument();
    expect(screen.getByText('请求过于频繁，请稍后再试。')).toBeInTheDocument();
  });

  it('should display countdown timer with default 60 seconds', () => {
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('60秒')).toBeInTheDocument();
    expect(screen.getByText(/页面将在.*60.*秒后自动刷新/)).toBeInTheDocument();
  });

  it('should display countdown timer with custom retryAfter from URL params', () => {
    render(
      <MemoryRouter initialEntries={['/429?retryAfter=30']}>
        <Routes>
          <Route path="/429" element={<TooManyRequestsPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('30秒')).toBeInTheDocument();
  });

  it('should disable retry button when countdown is active', () => {
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    const retryButton = screen.getByText('立即重试');
    expect(retryButton).toBeDisabled();
  });

  it('should reload page when countdown finishes', async () => {
    const useCountdown = require('../../../components/ErrorPages/useCountdown').default;
    useCountdown.mockReturnValue({
      seconds: 0,
      isFinished: true,
      reset: jest.fn(),
      pause: jest.fn(),
      resume: jest.fn()
    });
    
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(global.window.location.reload).toHaveBeenCalled();
    });
  });

  it('should navigate to home when go home button is clicked', () => {
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    const goHomeButton = screen.getByText('返回首页');
    fireEvent.click(goHomeButton);

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('should show progress indicator', () => {
    render(
      <MemoryRouter>
        <TooManyRequestsPage />
      </MemoryRouter>
    );

    const progressElement = document.querySelector('.ant-progress');
    expect(progressElement).toBeInTheDocument();
  });
});