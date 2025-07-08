import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ProblemsPage from '../../pages/problems/ProblemsPage';
import * as mathService from '../../api/mathService';

// Mock dependencies
jest.mock('../../api/mathService');
jest.mock('../../components/FormulaUtils', () => ({
  FormulaItem: ({ content }) => <div>Formula: {content}</div>,
  renderFormula: jest.fn((content) => `<div>Rendered: ${content}</div>`)
}));

// Mock react-router-dom
const mockUseParams = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => mockUseParams()
}));

// Mock antd components
jest.mock('antd', () => ({
  ...jest.requireActual('antd'),
  Tag: ({ children, ...props }) => <span {...props}>{children}</span>,
  message: {
    error: jest.fn(),
    success: jest.fn()
  }
}));

// Mock ProblemDetailDrawer
jest.mock('../../components/ProblemDetailDrawer', () => {
  return function MockProblemDetailDrawer({ open, onClose, problem }) {
    if (!open) return null;
    return (
      <div data-testid="problem-drawer">
        <div>Problem ID: {problem?.id}</div>
        <button onClick={onClose}>Close</button>
      </div>
    );
  };
});

// Mock ProComponents
jest.mock('@ant-design/pro-components', () => {
  const React = require('react');
  return {
    PageContainer: ({ children, subTitle, ...props }) => React.createElement('div', { 'data-testid': 'page-container', ...props }, children),
    ProCard: ({ children, loading, ...props }) => React.createElement('div', { 'data-testid': 'pro-card', ...props }, children),
    ProTable: ({ dataSource, columns, rowKey, loading: propLoading, ...props }) => {
      const data = dataSource || [];
      const loading = propLoading || false;

      if (loading) return React.createElement('div', null, 'Loading...');
      
      return React.createElement('div', { 'data-testid': 'pro-table' },
        React.createElement('table', null,
          React.createElement('thead', null,
            React.createElement('tr', null,
              columns.map((col, idx) => 
                React.createElement('th', { key: col.dataIndex || col.key || idx }, col.title)
              )
            )
          ),
          React.createElement('tbody', null,
            data.map((row, index) => 
              React.createElement('tr', { key: row[rowKey] || index },
                columns.map((col, idx) => {
                  const value = Array.isArray(col.dataIndex) 
                    ? col.dataIndex.reduce((obj, key) => obj?.[key], row)
                    : row[col.dataIndex];
                  return React.createElement('td', { key: col.dataIndex || col.key || idx },
                    col.render ? col.render(value, row) : value
                  );
                })
              )
            )
          )
        )
      );
    },
    ProFormGroup: ({ children }) => React.createElement('div', null, children),
    ProFormSwitch: ({ label }) => React.createElement('label', null, label, React.createElement('input', { type: 'checkbox' }))
  };
});

describe('ProblemsPage', () => {
  const mockProblems = {
    problems: [
      {
        id: 'prob_001',
        content: {
          statement: 'Given a right triangle with sides a=3 and b=4, find c.'
        },
        difficulty: 2,
        knowledge_tags: ['geometry', 'pythagorean'],
        created_at: '2025-01-01T00:00:00Z'
      },
      {
        id: 'prob_002',
        content: {
          statement: 'Solve: x² + 5x + 6 = 0'
        },
        difficulty: 3,
        knowledge_tags: ['algebra', 'quadratic'],
        created_at: '2025-01-02T00:00:00Z'
      },
      {
        id: 'prob_003',
        content: {
          statement: 'Find the area of a circle with radius 5.'
        },
        difficulty: 1,
        knowledge_tags: ['geometry', 'circles'],
        created_at: '2025-01-03T00:00:00Z'
      }
    ],
    total: 3,
    page: 1,
    per_page: 10
  };

  beforeEach(() => {
    // Default useParams return value
    mockUseParams.mockReturnValue({ category: 'algebra' });
    
    mathService.getProblems.mockClear();
    mathService.getProblems.mockResolvedValue(mockProblems);
    mathService.getProblemById.mockClear();
    mathService.getProblemById.mockResolvedValue(mockProblems.problems[0]);
  });

  const renderComponent = (pathname = '/problem/algebra') => {
    // Extract category from pathname
    const category = pathname.split('/').pop();
    mockUseParams.mockReturnValue({ category });
    
    return render(
      <MemoryRouter initialEntries={[pathname]}>
        <ProblemsPage />
      </MemoryRouter>
    );
  };

  describe('Component Loading', () => {
    it('should render page container', () => {
      renderComponent();
      expect(screen.getByTestId('page-container')).toBeInTheDocument();
    });

    it('should load problems on mount', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(mathService.getProblems).toHaveBeenCalledWith({
          tag: 'algebra',
          limit: 10,
          offset: 0,
          order_by: 'created_at',
          order: 'desc',
          difficulty: null,
          min_difficulty: null,
          max_difficulty: null
        });
      });
    });

    it('should display problems in table', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText(/Given a right triangle/)).toBeInTheDocument();
        expect(screen.getByText(/Solve: x² \+ 5x \+ 6 = 0/)).toBeInTheDocument();
        expect(screen.getByText(/Find the area of a circle/)).toBeInTheDocument();
      });
    });
  });

  describe('Problem Display', () => {
    it('should render problem text', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText(/Given a right triangle/)).toBeInTheDocument();
        expect(screen.getByText(/Solve: x² \+ 5x \+ 6 = 0/)).toBeInTheDocument();
      });
    });

    it('should display difficulty tags', async () => {
      renderComponent();
      
      await waitFor(() => {
        // Check for the specific difficulty values
        expect(screen.getByText('2.0')).toBeInTheDocument();
        expect(screen.getByText('3.0')).toBeInTheDocument();
        expect(screen.getByText('1.0')).toBeInTheDocument();
      });
    });

    it('should display problem tags', async () => {
      renderComponent();
      
      await waitFor(() => {
        // Since we're using a simplified ProTable mock, we need to check if the tags are being rendered
        // The ProTable mock should render the tags through the column render function
        const table = screen.getByTestId('pro-table');
        expect(table).toBeInTheDocument();
        
        // The tags are rendered inside the table cells
        // Use getAllByText since tags can appear multiple times
        expect(screen.getAllByText('geometry')).toHaveLength(2); // appears in 2 problems
        expect(screen.getByText('pythagorean')).toBeInTheDocument();
        expect(screen.getByText('algebra')).toBeInTheDocument();
        expect(screen.getByText('quadratic')).toBeInTheDocument();
        expect(screen.getByText('circles')).toBeInTheDocument();
      });
    });
  });

  describe('Problem Actions', () => {
    it('should open problem detail drawer when problem is clicked', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText(/Given a right triangle/)).toBeInTheDocument();
      });

      // Click on the problem text
      fireEvent.click(screen.getByText(/Given a right triangle/));

      await waitFor(() => {
        expect(screen.getByTestId('problem-drawer')).toBeInTheDocument();
        expect(screen.getByText('Problem ID: prob_001')).toBeInTheDocument();
      });
    });

    it('should close drawer when close button is clicked', async () => {
      renderComponent();
      
      await waitFor(() => {
        expect(screen.getByText(/Given a right triangle/)).toBeInTheDocument();
      });

      // Click on the problem text
      fireEvent.click(screen.getByText(/Given a right triangle/));

      await waitFor(() => {
        expect(screen.getByTestId('problem-drawer')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Close'));

      await waitFor(() => {
        expect(screen.queryByTestId('problem-drawer')).not.toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mathService.getProblems.mockRejectedValue(new Error('Network error'));
      
      renderComponent();

      // The component should still render the table even if the API fails
      await waitFor(() => {
        expect(screen.getByTestId('pro-table')).toBeInTheDocument();
      });
      
      // The table should be empty since the API failed
      const table = screen.getByTestId('pro-table');
      const tbody = table.querySelector('tbody');
      expect(tbody.children.length).toBe(0);
    });

    it('should handle empty problem list', async () => {
      mathService.getProblems.mockResolvedValue({
        problems: [],
        total: 0,
        page: 1,
        per_page: 10
      });

      renderComponent();

      await waitFor(() => {
        expect(screen.getByTestId('pro-table')).toBeInTheDocument();
      });
    });
  });

  describe('Category Navigation', () => {
    it('should load problems for different category', async () => {
      // Test initial load with geometry category
      renderComponent('/problem/geometry');

      await waitFor(() => {
        expect(mathService.getProblems).toHaveBeenCalledWith(
          expect.objectContaining({ tag: 'geometry' })
        );
      });

      // Clean up
      mathService.getProblems.mockClear();
      
      // Test a fresh render with algebra category
      const { unmount } = renderComponent('/problem/algebra');

      await waitFor(() => {
        expect(mathService.getProblems).toHaveBeenCalledWith(
          expect.objectContaining({ tag: 'algebra' })
        );
      });
      
      unmount();
    });
  });

  describe('Table Features', () => {
    it('should display table headers', async () => {
      renderComponent();

      await waitFor(() => {
        // The actual component uses Chinese headers, but we'll test with mocked English headers
        const headers = screen.getAllByRole('columnheader');
        expect(headers.length).toBeGreaterThan(0);
      });
    });

    it('should render problems with formulas', async () => {
      const problemWithFormula = {
        ...mockProblems,
        problems: [{
          id: 'prob_004',
          content: {
            statement: 'Calculate $\\int_0^1 x^2 dx$'
          },
          difficulty: 4,
          knowledge_tags: ['calculus'],
          created_at: '2025-01-04T00:00:00Z'
        }]
      };

      mathService.getProblems.mockResolvedValue(problemWithFormula);
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText(/Calculate/)).toBeInTheDocument();
        // Check if the formula is rendered
        expect(screen.getByText(/Rendered:/)).toBeInTheDocument();
      });
    });
  });

  describe('Pagination', () => {
    it('should handle pagination parameters', async () => {
      renderComponent();

      await waitFor(() => {
        expect(mathService.getProblems).toHaveBeenCalledWith({
          tag: 'algebra',
          limit: 10,
          offset: 0,
          order_by: 'created_at',
          order: 'desc',
          difficulty: null,
          min_difficulty: null,
          max_difficulty: null
        });
      });
    });
  });
});