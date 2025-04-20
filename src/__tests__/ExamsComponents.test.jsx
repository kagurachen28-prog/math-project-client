import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { I18nProvider } from '../i18n';
import { getExams, getExamById, hasExamPermission } from '../api/examService';

// Mock API services
jest.mock('../api/examService', () => ({
  getExams: jest.fn(),
  getExamById: jest.fn(),
  hasExamPermission: jest.fn(),
  shareExam: jest.fn(),
  deleteExam: jest.fn(),
  createExam: jest.fn(),
  updateExam: jest.fn()
}));

// Mock components
jest.mock('../components/LoadingSpinner', () => ({
  __esModule: true,
  default: () => <div data-testid="loading-spinner">Loading...</div>
}));

// Import the components after setting up mocks
import ExamsManager from '../components/ExamsManager';
import ExamDetail from '../components/ExamDetail';
import ExamFormModal from '../components/ExamFormModal';
import ExamPermissionModal from '../components/ExamPermissionModal';

// Mock data
const mockExams = {
  official: [
    {
      id: 1,
      competition_id: 1,
      year: 2023,
      month: 2,
      day: 15,
      title: "AMC 10A 2023",
      paper_type: 'A',
      duration_minutes: 75,
      question_count: 25,
      is_public: true
    },
    {
      id: 2,
      competition_id: 1,
      year: 2023,
      month: 2,
      day: 15,
      title: "AMC 10B 2023",
      paper_type: 'B',
      duration_minutes: 75,
      question_count: 25,
      is_public: true
    }
  ],
  mock: [
    {
      id: 1,
      competition_id: 1,
      year: 2023,
      month: 3,
      day: 1,
      title: "AMC 10 Mock Exam 1",
      duration_minutes: 75,
      question_count: 25,
      creator_id: 1,
      is_public: true
    }
  ],
  ai_generated: [
    {
      id: 1,
      competition_id: 1,
      year: 2023,
      month: 4,
      day: 10,
      title: "AMC 10 AI Exam 1",
      duration_minutes: 75,
      question_count: 25,
      creator_id: 1,
      is_public: false,
      model_version: "GPT-4"
    }
  ]
};

const mockExam = {
  id: 1,
  competition_id: 1,
  year: 2023,
  month: 2,
  day: 15,
  title: "AMC 10A 2023",
  paper_type: 'A',
  duration_minutes: 75,
  question_count: 25,
  description: "This is the official AMC 10A exam from 2023",
  is_public: true,
  problems: [
    {
      id: 1,
      problem_id: 101,
      problem_index: 0,
      points: 6,
      problem: {
        id: 101,
        title: "Problem 1",
        content: { statement: "What is 1+1?", answer: "2" }
      }
    },
    {
      id: 2,
      problem_id: 102,
      problem_index: 1,
      points: 6,
      problem: {
        id: 102,
        title: "Problem 2",
        content: { statement: "What is 2+2?", answer: "4" }
      }
    }
  ]
};

// Mock permissions
const mockPermissions = {
  canView: true,
  canEdit: true,
  canShare: true,
  isOwner: true
};

describe('ExamsManager Component', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock localStorage
    Storage.prototype.getItem = jest.fn(key => {
      if (key === 'user_id') return '1';
      if (key === 'token') return 'mock-token';
      return null;
    });
    
    // Mock API responses
    getExams.mockResolvedValue(mockExams);
  });
  
  test('renders the ExamsManager component with tabs', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamsManager />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Check loading state
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExams).toHaveBeenCalled();
    });
    
    // Check tabs are displayed
    await waitFor(() => {
      expect(screen.getByText('Official Exams')).toBeInTheDocument();
      expect(screen.getByText('Mock Exams')).toBeInTheDocument();
      expect(screen.getByText('AI-Generated Exams')).toBeInTheDocument();
    });
  });
  
  test('displays exams in the official tab', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamsManager />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExams).toHaveBeenCalled();
    });
    
    // Check official exams are displayed
    await waitFor(() => {
      expect(screen.getByText('AMC 10A 2023')).toBeInTheDocument();
      expect(screen.getByText('AMC 10B 2023')).toBeInTheDocument();
    });
  });
  
  test('changes tabs when clicked', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamsManager />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExams).toHaveBeenCalled();
    });
    
    // Click on Mock Exams tab
    fireEvent.click(screen.getByText('Mock Exams'));
    
    // Check mock exams are displayed
    await waitFor(() => {
      expect(screen.getByText('AMC 10 Mock Exam 1')).toBeInTheDocument();
    });
    
    // Click on AI-Generated Exams tab
    fireEvent.click(screen.getByText('AI-Generated Exams'));
    
    // Check AI exams are displayed
    await waitFor(() => {
      expect(screen.getByText('AMC 10 AI Exam 1')).toBeInTheDocument();
    });
  });
  
  test('displays create exam button for authenticated users', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamsManager />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExams).toHaveBeenCalled();
    });
    
    // Check create button is displayed
    await waitFor(() => {
      expect(screen.getByText('Create Exam')).toBeInTheDocument();
    });
  });
});

describe('ExamDetail Component', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Mock localStorage
    Storage.prototype.getItem = jest.fn(key => {
      if (key === 'user_id') return '1';
      if (key === 'token') return 'mock-token';
      return null;
    });
    
    // Mock API responses
    getExamById.mockResolvedValue(mockExam);
    hasExamPermission.mockResolvedValue(true);
  });
  
  test('renders the ExamDetail component with exam information', async () => {
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamDetail examId="1" examType="official" />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Check loading state
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExamById).toHaveBeenCalledWith('1', 'official');
    });
    
    // Check exam details are displayed
    await waitFor(() => {
      expect(screen.getByText('AMC 10A 2023')).toBeInTheDocument();
      expect(screen.getByText('75 minutes')).toBeInTheDocument();
      expect(screen.getByText('25 questions')).toBeInTheDocument();
      expect(screen.getByText('This is the official AMC 10A exam from 2023')).toBeInTheDocument();
    });
    
    // Check problems are displayed
    await waitFor(() => {
      expect(screen.getByText('Problem 1')).toBeInTheDocument();
      expect(screen.getByText('Problem 2')).toBeInTheDocument();
    });
  });
  
  test('shows edit and share buttons for owners', async () => {
    // Mock permissions
    hasExamPermission.mockImplementation(async (exam, permission) => {
      if (permission === 'edit') return true;
      if (permission === 'share') return true;
      return true;
    });
    
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamDetail examId="1" examType="official" />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExamById).toHaveBeenCalledWith('1', 'official');
      expect(hasExamPermission).toHaveBeenCalled();
    });
    
    // Check action buttons are displayed
    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.getByText('Share')).toBeInTheDocument();
    });
  });
  
  test('hides edit and share buttons for non-owners', async () => {
    // Mock permissions
    hasExamPermission.mockImplementation(async (exam, permission) => {
      if (permission === 'edit') return false;
      if (permission === 'share') return false;
      return true;
    });
    
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamDetail examId="1" examType="official" />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExamById).toHaveBeenCalledWith('1', 'official');
      expect(hasExamPermission).toHaveBeenCalled();
    });
    
    // Check action buttons are not displayed
    await waitFor(() => {
      expect(screen.queryByText('Edit')).not.toBeInTheDocument();
      expect(screen.queryByText('Share')).not.toBeInTheDocument();
    });
  });
  
  test('displays start exam button for all users with view permissions', async () => {
    // Mock permissions
    hasExamPermission.mockImplementation(async (exam, permission) => {
      if (permission === 'view') return true;
      return false;
    });
    
    render(
      <MemoryRouter>
        <I18nProvider>
          <ThemeProvider>
            <ExamDetail examId="1" examType="official" />
          </ThemeProvider>
        </I18nProvider>
      </MemoryRouter>
    );
    
    // Wait for data to load
    await waitFor(() => {
      expect(getExamById).toHaveBeenCalledWith('1', 'official');
      expect(hasExamPermission).toHaveBeenCalled();
    });
    
    // Check start exam button is displayed
    await waitFor(() => {
      expect(screen.getByText('Start Exam')).toBeInTheDocument();
    });
  });
});

describe('ExamFormModal Component', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
  });
  
  test('renders create form when no initialValues provided', () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamFormModal 
            visible={true} 
            examType="mock" 
            onSave={mockOnSave}
            onCancel={mockOnCancel}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Check form title indicates creation
    expect(screen.getByText('Create Mock Exam')).toBeInTheDocument();
    
    // Check form fields
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Competition')).toBeInTheDocument();
    expect(screen.getByLabelText('Year')).toBeInTheDocument();
    expect(screen.getByLabelText('Duration (minutes)')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Public')).toBeInTheDocument();
    
    // Check buttons
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
  });
  
  test('renders edit form when initialValues provided', () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamFormModal 
            visible={true} 
            examType="mock" 
            initialValues={{
              id: 1,
              title: "Test Mock Exam",
              competition_id: 1,
              year: 2023,
              duration_minutes: 75,
              description: "Test description",
              is_public: true
            }}
            onSave={mockOnSave}
            onCancel={mockOnCancel}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Check form title indicates editing
    expect(screen.getByText('Edit Mock Exam')).toBeInTheDocument();
    
    // Check form fields have initial values
    expect(screen.getByLabelText('Title')).toHaveValue('Test Mock Exam');
    expect(screen.getByLabelText('Duration (minutes)')).toHaveValue(75);
    expect(screen.getByLabelText('Description')).toHaveValue('Test description');
    expect(screen.getByLabelText('Public')).toBeChecked();
  });
  
  test('calls onCancel when cancel button clicked', () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamFormModal 
            visible={true} 
            examType="mock" 
            onSave={mockOnSave}
            onCancel={mockOnCancel}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Click cancel button
    fireEvent.click(screen.getByText('Cancel'));
    
    // Check onCancel was called
    expect(mockOnCancel).toHaveBeenCalled();
  });
  
  test('validates required fields before submission', async () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamFormModal 
            visible={true} 
            examType="mock" 
            onSave={mockOnSave}
            onCancel={mockOnCancel}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Click save without filling required fields
    fireEvent.click(screen.getByText('Save'));
    
    // Check validation messages
    await waitFor(() => {
      expect(screen.getByText('Please input the title!')).toBeInTheDocument();
      expect(screen.getByText('Please select a competition!')).toBeInTheDocument();
      expect(screen.getByText('Please input the year!')).toBeInTheDocument();
      expect(screen.getByText('Please input the duration!')).toBeInTheDocument();
    });
    
    // Check onSave was not called
    expect(mockOnSave).not.toHaveBeenCalled();
  });
});

describe('ExamPermissionModal Component', () => {
  const mockOnClose = jest.fn();
  const mockOnPermissionChanged = jest.fn();
  const mockAvailableUsers = [
    { id: 2, email: 'user1@example.com', name: 'User 1' },
    { id: 3, email: 'user2@example.com', name: 'User 2' }
  ];
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
  });
  
  test('renders the permission modal with available users', () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamPermissionModal 
            visible={true} 
            exam={mockExam}
            onClose={mockOnClose}
            onPermissionChanged={mockOnPermissionChanged}
            availableUsers={mockAvailableUsers}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Check title
    expect(screen.getByText('Share Exam: AMC 10A 2023')).toBeInTheDocument();
    
    // Check user selection dropdown
    expect(screen.getByLabelText('Select User')).toBeInTheDocument();
    
    // Check permission checkboxes
    expect(screen.getByLabelText('View')).toBeInTheDocument();
    expect(screen.getByLabelText('Edit')).toBeInTheDocument();
    
    // Check buttons
    expect(screen.getByText('Share')).toBeInTheDocument();
    expect(screen.getByText('Close')).toBeInTheDocument();
  });
  
  test('calls onClose when close button clicked', () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamPermissionModal 
            visible={true} 
            exam={mockExam}
            onClose={mockOnClose}
            onPermissionChanged={mockOnPermissionChanged}
            availableUsers={mockAvailableUsers}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Click close button
    fireEvent.click(screen.getByText('Close'));
    
    // Check onClose was called
    expect(mockOnClose).toHaveBeenCalled();
  });
  
  test('validates user selection before submission', async () => {
    render(
      <I18nProvider>
        <ThemeProvider>
          <ExamPermissionModal 
            visible={true} 
            exam={mockExam}
            onClose={mockOnClose}
            onPermissionChanged={mockOnPermissionChanged}
            availableUsers={mockAvailableUsers}
          />
        </ThemeProvider>
      </I18nProvider>
    );
    
    // Click share without selecting a user
    fireEvent.click(screen.getByText('Share'));
    
    // Check validation message
    await waitFor(() => {
      expect(screen.getByText('Please select a user!')).toBeInTheDocument();
    });
  });
});