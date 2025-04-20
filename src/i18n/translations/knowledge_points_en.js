// Knowledge Points i18n Translation File - English
// This file contains translations for the knowledge points feature

const categoriesTranslation = {
  // Category keys will be dynamically populated from the API
  // Each category will have name and description
  algebra: {
    name: 'Algebra',
    description: 'Study of mathematical symbols and rules for manipulating these symbols'
  },
  geometry: {
    name: 'Geometry',
    description: 'Study of shapes, sizes, positions, and dimensions'
  },
  numbers: {
    name: 'Numbers',
    description: 'Number theory and properties of numerical systems'
  },
  counting_and_probability: {
    name: 'Counting and Probability',
    description: 'Techniques for counting objects and determining probabilities'
  }
};

const subcategoriesTranslation = {
  // Organized by category key
  algebra: {
    linear_equations: {
      name: 'Linear Equations',
      description: 'Equations with variables of the first degree'
    },
    quadratic_equations: {
      name: 'Quadratic Equations',
      description: 'Equations containing terms of degree at most 2'
    },
    polynomials: {
      name: 'Polynomials',
      description: 'Expressions consisting of variables and coefficients'
    }
  },
  geometry: {
    triangles: {
      name: 'Triangles',
      description: 'Three-sided polygons and their properties'
    },
    circles: {
      name: 'Circles',
      description: 'Sets of points equidistant from a center point'
    },
    polygons: {
      name: 'Polygons',
      description: 'Plane figures bounded by a finite sequence of straight line segments'
    }
  },
  numbers: {
    integers: {
      name: 'Integers',
      description: 'Whole numbers and their properties'
    },
    fractions: {
      name: 'Fractions',
      description: 'Ratios of integers and operations with fractions'
    }
  },
  counting_and_probability: {
    permutations: {
      name: 'Permutations',
      description: 'Arrangements of objects in specific orders'
    },
    combinations: {
      name: 'Combinations',
      description: 'Selections of objects without regard to order'
    },
    probability_rules: {
      name: 'Probability Rules',
      description: 'Fundamental rules for calculating probabilities'
    }
  }
};

const knowledgePointsUiTranslation = {
  title: 'Knowledge Points',
  categories: 'Categories',
  subcategories: 'Subcategories',
  selectCategory: 'Select a category',
  selectSubcategory: 'Select a subcategory',
  noCategory: 'No category selected',
  noSubcategory: 'No subcategory selected',
  details: 'Details',
  examples: 'Examples',
  examplePrefix: 'Example',
  problemLabel: 'Problem',
  solutionLabel: 'Solution',
  noExamples: 'No examples available',
  noDetails: 'No detailed information available',
  relatedConcepts: 'Related Concepts',
  relatedContentNotFound: 'Related content not found',
  errorFetchingRelated: 'Failed to fetch related content',
  noKnowledgePoints: 'No knowledge points found',
  loadingKnowledgePoints: 'Loading knowledge points...',
  search: 'Search knowledge points',
  languageSelector: 'Select language',
  backToList: 'Back to list',
  
  // New translations for formatting options
  languageSpecificFormatting: 'Language-Specific Formatting',
  dateFormats: 'Date Formats',
  numberFormats: 'Number Formats',
  mathTerms: 'Mathematical Terms',
  shortDateFormat: 'Short Date Format',
  longDateFormat: 'Long Date Format',
  fullDateFormat: 'Full Date Format',
  timeFormat: 'Time Format',
  decimalFormat: 'Decimal Format',
  currencyFormat: 'Currency Format',
  percentFormat: 'Percent Format',
  unitExample: 'Unit Example',
  formatExample: 'Formatting Example'
};

export const knowledgePoints = {
  categories: categoriesTranslation,
  subcategories: subcategoriesTranslation,
  ui: knowledgePointsUiTranslation,
  // Content keys will be added dynamically based on API responses
  content: {}
};

// This will be merged with other translations in the main en.js file