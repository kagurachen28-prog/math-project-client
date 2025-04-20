// Knowledge Points i18n Translation File - Chinese
// 知识点国际化翻译文件 - 中文

const categoriesTranslation = {
  // Category keys will be dynamically populated from the API
  // Each category will have name and description
  algebra: {
    name: '代数',
    description: '研究数学符号和操作这些符号的规则'
  },
  geometry: {
    name: '几何',
    description: '研究形状、大小、位置和尺寸'
  },
  numbers: {
    name: '数论',
    description: '数字理论和数值系统的属性'
  },
  counting_and_probability: {
    name: '计数与概率',
    description: '对象计数和概率确定的技术'
  }
};

const subcategoriesTranslation = {
  // Organized by category key
  algebra: {
    linear_equations: {
      name: '线性方程',
      description: '包含一次变量的方程'
    },
    quadratic_equations: {
      name: '二次方程',
      description: '包含最高为2次项的方程'
    },
    polynomials: {
      name: '多项式',
      description: '由变量和系数组成的表达式'
    }
  },
  geometry: {
    triangles: {
      name: '三角形',
      description: '三边多边形及其属性'
    },
    circles: {
      name: '圆',
      description: '到中心点等距的点集'
    },
    polygons: {
      name: '多边形',
      description: '由有限数量的直线段围成的平面图形'
    }
  },
  numbers: {
    integers: {
      name: '整数',
      description: '整数及其属性'
    },
    fractions: {
      name: '分数',
      description: '整数的比值和分数运算'
    }
  },
  counting_and_probability: {
    permutations: {
      name: '排列',
      description: '对象按特定顺序的排列'
    },
    combinations: {
      name: '组合',
      description: '不考虑顺序的对象选择'
    },
    probability_rules: {
      name: '概率规则',
      description: '计算概率的基本规则'
    }
  }
};

const knowledgePointsUiTranslation = {
  title: '知识点',
  categories: '类别',
  subcategories: '子类别',
  selectCategory: '选择类别',
  selectSubcategory: '选择子类别',
  noCategory: '未选择类别',
  noSubcategory: '未选择子类别',
  details: '详情',
  examples: '例题',
  examplePrefix: '例题',
  problemLabel: '问题',
  solutionLabel: '解答',
  noExamples: '暂无例题',
  noDetails: '暂无详细信息',
  relatedConcepts: '相关概念',
  relatedContentNotFound: '相关内容未找到',
  errorFetchingRelated: '获取相关内容失败',
  noKnowledgePoints: '未找到知识点',
  loadingKnowledgePoints: '正在加载知识点...',
  search: '搜索知识点',
  languageSelector: '选择语言',
  backToList: '返回列表',
  
  // New translations for formatting options
  languageSpecificFormatting: '语言特定格式化',
  dateFormats: '日期格式',
  numberFormats: '数字格式',
  mathTerms: '数学术语',
  shortDateFormat: '短日期格式',
  longDateFormat: '长日期格式',
  fullDateFormat: '完整日期格式',
  timeFormat: '时间格式',
  decimalFormat: '十进制格式',
  currencyFormat: '货币格式',
  percentFormat: '百分比格式',
  unitExample: '单位示例',
  formatExample: '格式化示例'
};

export const knowledgePoints = {
  categories: categoriesTranslation,
  subcategories: subcategoriesTranslation,
  ui: knowledgePointsUiTranslation,
  // Content keys will be added dynamically based on API responses
  content: {}
};

// This will be merged with other translations in the main zh.js file