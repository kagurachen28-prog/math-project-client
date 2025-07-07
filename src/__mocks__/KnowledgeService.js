// Mock for KnowledgeService.js

const mockKnowledgeService = {
  getCategories: jest.fn().mockResolvedValue([
    { id: 'cat1', name: '代数', nameEn: 'Algebra' },
    { id: 'cat2', name: '几何', nameEn: 'Geometry' }
  ]),
  getSubcategories: jest.fn().mockResolvedValue([
    { id: 'sub1', name: '代数基础', nameEn: 'Basic Algebra', categoryId: 'cat1' },
    { id: 'sub2', name: '方程与不等式', nameEn: 'Equations and Inequalities', categoryId: 'cat1' }
  ]),
  getKnowledgePoints: jest.fn().mockResolvedValue([
    { 
      id: 'kp1', 
      name: '一元二次方程', 
      nameEn: 'Quadratic Equations',
      subcategoryId: 'sub2',
      description: '一元二次方程的标准形式为 $ax^2 + bx + c = 0$，其中 $a \\neq 0$',
      descriptionEn: 'The standard form of a quadratic equation is $ax^2 + bx + c = 0$, where $a \\neq 0$'
    }
  ]),
  getExample: jest.fn().mockResolvedValue({
    id: 'ex1',
    content: '求解方程 $x^2 - 5x + 6 = 0$',
    contentEn: 'Solve the equation $x^2 - 5x + 6 = 0$',
    solution: '使用公式 $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
    solutionEn: 'Use the formula $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$'
  }),
  getKnowledgePointsByCategory: jest.fn().mockResolvedValue([]),
  getReadStatus: jest.fn().mockResolvedValue({})
};

export default mockKnowledgeService;
