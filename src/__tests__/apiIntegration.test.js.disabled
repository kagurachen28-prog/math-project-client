/**
 * API Integration Tests for Math Project Client
 * 
 * This test file checks integration between the frontend client and the updated backend API.
 * It specifically tests the new competition and problem endpoints.
 */

import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {
  getCompetitionCount,
  getCompetitionList,
  getCompetitionDetail,
  getCompetitionRules,
  getProblemsCount,
  getProblems,
  getProblemById,
  getKnowledgeTags
} from '../api/mathService';

// Create a mock for the axios instance
const mock = new MockAdapter(axios);

// Sample data for tests
const mockCompetitions = [
  {
    id: 1,
    abbreviation: 'AMC',
    country: 'USA',
    level: 'High School',
    details: {
      en: { title: 'American Mathematics Competition', description: 'A high school math competition' },
      zh: { title: '美国数学竞赛', description: '高中数学竞赛' }
    }
  },
  {
    id: 2,
    abbreviation: 'IMO',
    country: 'International',
    level: 'High School',
    details: {
      en: { title: 'International Mathematical Olympiad', description: 'International high school competition' },
      zh: { title: '国际数学奥林匹克竞赛', description: '国际高中数学竞赛' }
    }
  }
];

const mockCompetitionRules = [
  {
    id: 1,
    competition_id: 1,
    year: 2023,
    scoring_rules: {
      points_per_correct: 6,
      points_per_incorrect: -1.5,
      points_per_blank: 0
    }
  }
];

const mockProblems = [
  {
    id: 1,
    difficulty: 3.5,
    knowledge_tags: ['algebra', 'equations'],
    content: {
      statement: 'Solve for x: 2x + 5 = 15',
      solution: 'x = 5'
    }
  },
  {
    id: 2,
    difficulty: 4.0,
    knowledge_tags: ['geometry', 'triangles'],
    content: {
      statement: 'Find the area of a triangle with sides 3, 4, and 5',
      solution: 'Area = 6'
    }
  }
];

describe('Competition API Integration', () => {
  beforeEach(() => {
    // Reset mock
    mock.reset();
    
    // Mock localStorage for authentication
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => 'fake-token'),
        setItem: jest.fn(),
        removeItem: jest.fn()
      },
      writable: true
    });
  });

  test('getCompetitionCount returns the correct count', async () => {
    // Mock the API response
    mock.onGet('/api/competitions/count').reply(200, { count: 2 });
    
    // Call the function
    const count = await getCompetitionCount();
    
    // Check the result
    expect(count).toBe(2);
  });

  test('getCompetitionList returns competitions with correct structure', async () => {
    // Mock the API response for English
    mock.onGet('/api/competitions/list', { params: { lang: 'en' }}).reply(200, mockCompetitions);
    
    // Call the function
    const competitions = await getCompetitionList('en');
    
    // Check the result
    expect(competitions).toHaveLength(2);
    expect(competitions[0]).toHaveProperty('abbreviation');
    expect(competitions[0]).toHaveProperty('details.en.title');
    expect(competitions[0].details.en.title).toBe('American Mathematics Competition');
  });

  test('getCompetitionDetail returns a competition with correct structure', async () => {
    // Mock the API response
    mock.onGet('/api/competitions/detail', { params: { abbr: 'AMC' }}).reply(200, mockCompetitions[0]);
    
    // Call the function
    const competition = await getCompetitionDetail('AMC');
    
    // Check the result
    expect(competition).toHaveProperty('id', 1);
    expect(competition).toHaveProperty('abbreviation', 'AMC');
    expect(competition.details.zh.title).toBe('美国数学竞赛');
  });

  test('getCompetitionRules returns rules with correct structure', async () => {
    // Mock the API response
    mock.onGet('/api/competitions/1/rules', { params: { year: 2023 }}).reply(200, mockCompetitionRules);
    
    // Call the function
    const rules = await getCompetitionRules(1, 2023);
    
    // Check the result
    expect(rules).toHaveLength(1);
    expect(rules[0]).toHaveProperty('scoring_rules');
    expect(rules[0].scoring_rules).toHaveProperty('points_per_correct', 6);
  });
});

describe('Problems API Integration', () => {
  beforeEach(() => {
    // Reset mock
    mock.reset();
    
    // Mock localStorage for authentication
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => 'fake-token'),
        setItem: jest.fn(),
        removeItem: jest.fn()
      },
      writable: true
    });
  });

  test('getProblemsCount returns the correct count', async () => {
    // Mock the API response
    mock.onGet('/api/problems/count').reply(200, { count: 100 });
    
    // Call the function
    const count = await getProblemsCount();
    
    // Check the result
    expect(count).toBe(100);
  });

  test('getProblems returns problems with correct structure', async () => {
    // Mock the API response
    mock.onGet('/api/problems', { params: { limit: 10, offset: 0 }}).reply(200, {
      problems: mockProblems,
      total: 2
    });
    
    // Call the function
    const result = await getProblems({ limit: 10, offset: 0 });
    
    // Check the result
    expect(result).toHaveProperty('problems');
    expect(result).toHaveProperty('total', 2);
    expect(result.problems).toHaveLength(2);
    expect(result.problems[0]).toHaveProperty('difficulty');
    expect(result.problems[0]).toHaveProperty('content.statement');
  });

  test('getProblemById returns a problem with correct structure', async () => {
    // Mock the API response
    mock.onGet('/api/problems/1').reply(200, mockProblems[0]);
    
    // Call the function
    const problem = await getProblemById(1);
    
    // Check the result
    expect(problem).toHaveProperty('id', 1);
    expect(problem).toHaveProperty('difficulty', 3.5);
    expect(problem).toHaveProperty('content.statement');
    expect(problem.content.statement).toBe('Solve for x: 2x + 5 = 15');
  });

  test('getKnowledgeTags returns an array of tags', async () => {
    const mockTags = ['algebra', 'geometry', 'number theory', 'combinatorics'];
    
    // Mock the API response
    mock.onGet('/api/problems/tags').reply(200, mockTags);
    
    // Call the function
    const tags = await getKnowledgeTags();
    
    // Check the result
    expect(Array.isArray(tags)).toBe(true);
    expect(tags).toHaveLength(4);
    expect(tags).toContain('algebra');
    expect(tags).toContain('geometry');
  });
}); 