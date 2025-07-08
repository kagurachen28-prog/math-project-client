module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': ['babel-jest', { configFile: './babel.config.js' }]
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/src/__tests__/__mocks__/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^antd$': 'antd',
    '^antd/es/(.*)$': 'antd/lib/$1',
    // 添加对Vite特定导入的支持
    '^virtual:(.*)$': '<rootDir>/src/__mocks__/virtual.js',
    // 修复文件扩展名问题
    '^(.*)\\.js$': '$1',
    // Mock rateLimitHandler
    '^.*/rateLimitHandler\\.jsx$': '<rootDir>/src/__mocks__/rateLimitHandler.jsx',
    // 关键组件的模拟
    '^../components/LoadingSpinner$': '<rootDir>/src/components/LoadingSpinner',
    '^../OnlineExam$': '<rootDir>/src/OnlineExam',
    '^../src/i18n$': '<rootDir>/src/i18n/index',
    // Mock ES模块库
    '^unified$': '<rootDir>/src/__mocks__/unified.js',
    '^remark-parse$': '<rootDir>/src/__mocks__/remark-parse.js',
    '^remark-math$': '<rootDir>/src/__mocks__/remark-math.js',
    '^remark-rehype$': '<rootDir>/src/__mocks__/remark-rehype.js',
    '^rehype-katex$': '<rootDir>/src/__mocks__/rehype-katex.js',
    '^rehype-stringify$': '<rootDir>/src/__mocks__/rehype-stringify.js',
    '^unist-util-visit$': '<rootDir>/src/__mocks__/unist-util-visit.js',
    '^unist-util-visit-parents$': '<rootDir>/src/__mocks__/unist-util-visit.js',
    // Mock styled-components
    '^styled-components$': '<rootDir>/src/__mocks__/styled-components.js'
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(antd|@ant-design|rc-|@babel/runtime|unified|remark-parse|remark-math|remark-rehype|rehype-katex|rehype-stringify|unist-util-visit|mdast-util-|micromark|decode-named-character-reference|character-entities|property-information|space-separated-tokens|comma-separated-tokens|hast-util-|web-namespaces|vfile|trough|bail|is-plain-obj|unified-|vfile-message|unist-util-|mdast-util-|axios|devlop)/.*)'
  ],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.{js,jsx}', '<rootDir>/src/**/*.{spec,test}.{js,jsx}', '<rootDir>/__tests__/**/*.{js,jsx}'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/__mocks__/',
    '/src/__tests__/__mocks__/',
  ],
  moduleFileExtensions: ['js', 'jsx', 'json', 'node'],
  // 环境变量，模拟Vite的环境变量
  globals: {
    'import.meta': {
      env: {
        VITE_APP_API_URL: 'http://localhost:8888',
        BASE_URL: '/'
      }
    }
  },
  // Coverage configuration
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/index.js',
    '!src/setupTests.js',
    '!src/**/*.test.{js,jsx}',
    '!src/**/*.spec.{js,jsx}',
    '!src/__tests__/**',
    '!src/__mocks__/**',
    '!src/**/*.disabled',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    global: {
      statements: 8,  // Current: ~8.4%
      branches: 6,    // Current: ~6.56%
      functions: 5,   // Current: ~5.75%
      lines: 8,       // Current: ~8.55%
    },
  },
  coverageReporters: ['text', 'lcov', 'html', 'json-summary', 'json'],
  coverageDirectory: 'coverage-reports/jest-coverage',
};