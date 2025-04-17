import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getRandomExamQuestions } from '../api/mathService';

// Set up NODE_ENV for testing
if (typeof process === 'undefined') {
  global.process = { env: { NODE_ENV: 'test' } };
} else {
  process.env.NODE_ENV = 'test';
}

// Create default token object for theme
const defaultToken = {
  colorPrimary: '#1890ff',
  colorBgContainer: '#fff',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  colorBgLayout: '#f5f5f5',
  colorError: '#ff4d4f',
  boxShadowCard: '0 1px 2px rgba(0, 0, 0, 0.1)',
  colorBorderSecondary: '#f0f0f0',
  colorPrimaryBg: '#e6f7ff',
};

// Mock the theme hook
jest.mock('antd/es/theme/internal', () => ({
  useToken: () => ({ token: defaultToken }),
}));

// Mock the mathService module
jest.mock('../api/mathService', () => ({
  getRandomExamQuestions: jest.fn().mockImplementation(() => {
    return Promise.resolve(Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      question: `Test Question ${i + 1}`,
      options: {
        A: `Option A for question ${i + 1}`,
        B: `Option B for question ${i + 1}`,
        C: `Option C for question ${i + 1}`,
        D: `Option D for question ${i + 1}`,
      },
    })));
  }),
}));

// Mock the ProblemRenderer
jest.mock('../components/ProblemRenderer', () => ({
  renderProblemContent: jest.fn().mockImplementation((q) => Promise.resolve({
    question: `<div>${q.question || 'Test question'}</div>`,
    options: q.options || ['Option A', 'Option B', 'Option C', 'Option D'],
  })),
}));

// Mock window.location.href
Object.defineProperty(window, 'location', {
  writable: true,
  value: { href: '' },
});

// Mock the fullscreen API
document.exitFullscreen = jest.fn().mockImplementation(() => Promise.resolve());
document.documentElement.requestFullscreen = jest.fn().mockImplementation(() => Promise.resolve());
Object.defineProperty(document, 'fullscreenElement', {
  writable: true,
  value: null,
});

// Mock i18n hook
jest.mock('../i18n', () => ({
  useI18n: () => ({
    locale: 'en',
    t: (key, params = {}) => {
      const translations = {
        'exam.title': 'Online Exam',
        'exam.loading': 'Loading exam questions...',
        'exam.description': 'Practice Exam',
        'exam.instructions.fullscreen': 'Fullscreen Mode',
        'exam.instructions.fullscreenDesc': 'This exam will run in fullscreen mode',
        'exam.instructions.totalQuestions': 'The exam contains 25 questions',
        'exam.instructions.scoring': 'Each question is worth 5 points',
        'exam.instructions.timeLimit': 'You have 75 minutes to complete this exam',
        'exam.instructions.autoSubmit': 'The exam will auto-submit when time expires',
        'exam.start': 'Start Exam',
        'exam.loadError': 'Failed to load exam questions',
        'exam.reload': 'Reload',
        'exam.confirmSubmit.title': 'Submit Exam?',
        'exam.confirmSubmit.content': 'Are you sure you want to submit your exam?',
        'exam.confirmSubmit.ok': 'Submit',
        'exam.confirmSubmit.cancel': 'Cancel',
        'exam.autoSubmit.title': 'Time Expired',
        'exam.autoSubmit.content': 'Your exam has been automatically submitted',
        'exam.confirmExit.title': 'Exit Fullscreen?',
        'exam.confirmExit.content': 'Are you sure you want to exit fullscreen mode?',
        'exam.confirmExit.ok': 'Exit',
        'exam.confirmExit.cancel': 'Cancel',
        'exam.navigation': 'Question Navigator',
        'exam.completed': `${params.answered || 0}/${params.total || 25} completed`,
        'exam.question': `Question ${params.num || 1}`,
        'exam.answered': 'Answered',
        'exam.unanswered': 'Not answered',
        'exam.loadingQuestion': 'Loading question...',
        'exam.prev': 'Previous',
        'exam.next': 'Next',
        'exam.submit': 'Submit Exam',
        'exam.navigationDrawer': 'Questions',
        'exam.infoDrawer': 'Exam Information',
        'exam.duration': 'Exam Duration',
        'exam.timeRemaining': 'Time Remaining',
        'exam.progress': 'Progress',
        'exam.examInfo': 'Exam Info',
        'exam.confirmExit.warning': 'Warning',
        'exam.confirmExit.description': 'Exiting fullscreen mode may be considered as cheating',
      };
      return translations[key] || key;
    },
  }),
}));

// Mock antd components
jest.mock('antd', () => {
  const MockLayout = ({ children, style }) => <div data-testid="layout" style={style}>{children}</div>;
  MockLayout.Header = ({ children, style }) => <header data-testid="header" style={style}>{children}</header>;
  MockLayout.Content = ({ children, style }) => <main data-testid="content" style={style}>{children}</main>;
  MockLayout.Sider = ({ children, style, width }) => <aside data-testid="sider" style={{ ...style, width }}>{children}</aside>;

  const Modal = {
    confirm: jest.fn(({ onOk }) => onOk && onOk()),
    info: jest.fn(({ onOk }) => onOk && onOk()),
    destroyAll: jest.fn(),
  };

  return {
    Layout: MockLayout,
    Button: ({ children, onClick, type, disabled, icon }) => (
      <button 
        onClick={onClick} 
        disabled={disabled} 
        data-testid={`button-${children?.toString().toLowerCase().replace(/\s+/g, ' ')}`}
        data-type={type}
      >
        {icon}{children}
      </button>
    ),
    Card: ({ children, title, style }) => (
      <div data-testid="card" style={style}>
        {title && <div data-testid="card-title">{typeof title === 'function' ? title() : title}</div>}
        {children}
      </div>
    ),
    Radio: {
      Group: ({ children, value, onChange }) => (
        <div data-testid="radio-group" data-value={value} onChange={onChange}>
          {children}
        </div>
      ),
      Button: ({ children, value, style }) => (
        <div data-testid={`radio-button-${value}`} data-value={value} style={style}>{children}</div>
      ),
    },
    Progress: ({ percent, status, format }) => (
      <div data-testid="progress" data-percent={percent} data-status={status}>
        {format ? format() : `${percent}%`}
      </div>
    ),
    Modal,
    Space: ({ children, direction }) => (
      <div data-testid="space" data-direction={direction}>{children}</div>
    ),
    Typography: {
      Title: ({ children, level }) => <div data-testid={`title-${level}`}>{children}</div>,
      Paragraph: ({ children }) => <p data-testid="paragraph">{children}</p>,
      Text: ({ children, strong, type }) => (
        <span data-testid="text" data-strong={strong} data-type={type}>{children}</span>
      ),
    },
    Flex: ({ children, vertical, justify, align, gap, style }) => (
      <div 
        data-testid="flex" 
        data-vertical={vertical} 
        data-justify={justify} 
        data-align={align} 
        data-gap={gap} 
        style={style}
      >
        {children}
      </div>
    ),
    Badge: ({ children, count, status, text }) => (
      <span data-testid="badge" data-count={count} data-status={status}>
        {text}{children}
      </span>
    ),
    Divider: ({ style }) => <hr data-testid="divider" style={style} />,
    Alert: ({ type, message, description, showIcon }) => (
      <div data-testid="alert" data-type={type} data-show-icon={showIcon}>
        <div>{message}</div>
        {description && <div>{description}</div>}
      </div>
    ),
    Drawer: ({ title, onClose, open, children }) => (
      open ? <div data-testid="drawer" data-title={title}>
        <button onClick={onClose}>Close</button>
        {children}
      </div> : null
    ),
    FloatButton: {
      Group: ({ children, style }) => <div data-testid="float-button-group" style={style}>{children}</div>,
    },
    message: {
      success: jest.fn(),
      error: jest.fn(),
    },
    Statistic: {
      Countdown: ({ value, format }) => (
        <div data-testid="countdown">{format}</div>
      ),
    },
    Grid: {
      useBreakpoint: () => ({
        md: true,
      }),
    },
    theme: {
      useToken: () => ({
        token: defaultToken,
      }),
    },
  };
});

// Now import OnlineExamSystem after all mocks
import OnlineExamSystem from '../OnlineExam';

describe('OnlineExamSystem', () => {
  // Mock exam questions data
  const mockQuestions = Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    question: `Test Question ${i + 1}`,
    options: {
      A: `Option A for question ${i + 1}`,
      B: `Option B for question ${i + 1}`,
      C: `Option C for question ${i + 1}`,
      D: `Option D for question ${i + 1}`,
    },
  }));
  
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    window.location.href = '';
    document.fullscreenElement = null;
    
    // Mock the API response
    getRandomExamQuestions.mockResolvedValue(mockQuestions);
  });

  test('renders loading state initially', async () => {
    render(<OnlineExamSystem />);
    
    // It should show loading state first
    expect(screen.getByText('Loading exam questions...')).toBeInTheDocument();
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText('Loading exam questions...')).not.toBeInTheDocument();
    });
  });
  
  test('renders exam instructions before starting', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check instructions are displayed
    expect(screen.getByText('Fullscreen Mode')).toBeInTheDocument();
    expect(screen.getByText('The exam contains 25 questions')).toBeInTheDocument();
    expect(screen.getByText('Start Exam')).toBeInTheDocument();
  });
  
  test('starts exam when start button is clicked', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Start Exam')).toBeInTheDocument();
    });
    
    // Click start button - using getByRole to find the button more reliably
    fireEvent.click(screen.getByRole('button', { name: /start exam/i }));
    
    // Should enter fullscreen mode
    expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    
    // Should show question content
    await waitFor(() => {
      expect(screen.getByTestId('card')).toBeInTheDocument();
    });
  });
  
  test('navigates between questions', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading and start exam
    await waitFor(() => {
      expect(screen.getByTestId('button-start exam')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId('button-start exam'));
    
    // Should show first question
    await waitFor(() => {
      expect(screen.getByTestId('card-title')).toBeInTheDocument();
    });
    
    // Navigate to next question
    fireEvent.click(screen.getByTestId('button-next'));
    
    // Should show second question
    expect(screen.getByTestId('card-title')).toHaveTextContent('Question 2');
    
    // Navigate back
    fireEvent.click(screen.getByTestId('button-previous'));
    
    // Should show first question again
    expect(screen.getByTestId('card-title')).toHaveTextContent('Question 1');
  });
  
  test('selects an answer for a question', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading and start exam
    await waitFor(() => {
      expect(screen.getByTestId('button-start exam')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId('button-start exam'));
    
    // Should show question options
    await waitFor(() => {
      expect(screen.getByTestId('radio-group')).toBeInTheDocument();
    });
    
    // Change the radio group value
    const radioGroup = screen.getByTestId('radio-group');
    fireEvent.change(radioGroup, { target: { value: 'A' } });
    
    // Navigate to next question and back to check if answer persists
    fireEvent.click(screen.getByTestId('button-next'));
    fireEvent.click(screen.getByTestId('button-previous'));
    
    // Should show the selected answer
    expect(screen.getByTestId('radio-group')).toHaveAttribute('data-value', 'A');
  });
  
  test('submits exam and redirects to results page', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading and start exam
    await waitFor(() => {
      expect(screen.getByTestId('button-start exam')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId('button-start exam'));
    
    // Wait for question to render
    await waitFor(() => {
      expect(screen.getByTestId('card')).toBeInTheDocument();
    });
    
    // Select an answer for the first question
    const radioGroup = screen.getByTestId('radio-group');
    fireEvent.change(radioGroup, { target: { value: 'A' } });
    
    // Navigate to last question (need to click next 24 times)
    for (let i = 0; i < 24; i++) {
      fireEvent.click(screen.getByTestId('button-next'));
    }
    
    // Click submit on the last question
    fireEvent.click(screen.getByTestId('button-next'));
    
    // Should redirect to results page
    expect(window.location.href).toBe('/examresult?score=5');
  });
  
  test('auto-submits when timer expires', async () => {
    // Mock timer expiration
    jest.useFakeTimers();
    
    render(<OnlineExamSystem />);
    
    // Wait for loading and start exam
    await waitFor(() => {
      expect(screen.getByTestId('button-start exam')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId('button-start exam'));
    
    // Wait for question to render
    await waitFor(() => {
      expect(screen.getByTestId('card')).toBeInTheDocument();
    });
    
    // Mark one question as answered
    const radioGroup = screen.getByTestId('radio-group');
    fireEvent.change(radioGroup, { target: { value: 'A' } });
    
    // Fast-forward timer until time expires (75 minutes + 1 second)
    act(() => {
      jest.advanceTimersByTime(75 * 60 * 1000 + 1000);
    });
    
    // Check if auto-submit triggered
    expect(window.location.href).toBe('/examresult?score=5');
    
    jest.useRealTimers();
  });
  
  test('shows confirm modal when trying to exit fullscreen', async () => {
    // Create a mock for Modal.confirm that captures the onOk callback
    let capturedOnOk = null;
    const modalConfirmMock = jest.fn().mockImplementation(({ onOk }) => {
      capturedOnOk = onOk;
      return { destroy: jest.fn() };
    });
    
    // Override the Modal.confirm mock for this specific test
    const originalModalConfirm = require('antd').Modal.confirm;
    require('antd').Modal.confirm = modalConfirmMock;
    
    render(<OnlineExamSystem />);
    
    // Wait for loading and start exam
    await waitFor(() => {
      expect(screen.getByTestId('button-start exam')).toBeInTheDocument();
    });
    
    fireEvent.click(screen.getByTestId('button-start exam'));
    
    // Wait for question to render
    await waitFor(() => {
      expect(screen.getByTestId('card')).toBeInTheDocument();
    });
    
    // Simulate being in fullscreen mode
    document.fullscreenElement = document.documentElement;
    
    // Simulate exiting fullscreen
    const event = new Event('fullscreenchange');
    document.dispatchEvent(event);
    
    // Verify that Modal.confirm was called
    expect(modalConfirmMock).toHaveBeenCalled();
    
    // Now manually trigger the onOk callback that would happen when user confirms
    if (capturedOnOk) {
      capturedOnOk();
      expect(document.exitFullscreen).toHaveBeenCalled();
    }
    
    // Restore the original Modal.confirm for subsequent tests
    require('antd').Modal.confirm = originalModalConfirm;
  });

  test('handles API error gracefully', async () => {
    // Mock API failure
    getRandomExamQuestions.mockRejectedValueOnce(new Error('API Error'));
    
    render(<OnlineExamSystem />);
    
    // Wait for the loading state to disappear
    await waitFor(() => {
      expect(screen.queryByText('Loading exam questions...')).not.toBeInTheDocument();
    });
    
    // Should show error and reload button
    await waitFor(() => {
      expect(screen.getByText('Failed to load exam questions')).toBeInTheDocument();
    });
    expect(screen.getByTestId('button-reload')).toBeInTheDocument();
  });
});