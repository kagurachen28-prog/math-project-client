module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': ['babel-jest', { configFile: './babel.config.js' }]
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^antd/es/(.*)$': 'antd/lib/$1',
    // 添加对Vite特定导入的支持
    '^virtual:(.*)$': '<rootDir>/src/__mocks__/virtual.js',
    // 修复文件扩展名问题
    '^(.*)\\.js$': '$1',
    // 关键组件的模拟
    '^../components/LoadingSpinner$': '<rootDir>/src/components/LoadingSpinner',
    '^../OnlineExam$': '<rootDir>/src/OnlineExam',
    '^../src/i18n$': '<rootDir>/src/i18n/index',
    // Mock ES模块库
    '^remark-parse$': '<rootDir>/src/__mocks__/markdown-processors.js',
    '^remark-math$': '<rootDir>/src/__mocks__/markdown-processors.js',
    '^remark-rehype$': '<rootDir>/src/__mocks__/markdown-processors.js',
    '^rehype-katex$': '<rootDir>/src/__mocks__/markdown-processors.js',
    '^rehype-stringify$': '<rootDir>/src/__mocks__/markdown-processors.js',
    '^unified$': '<rootDir>/src/__mocks__/unified.js'
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(antd|@ant-design|rc-|@babel/runtime|unified|remark-parse|remark-math|remark-rehype|rehype-katex|rehype-stringify|unist-util-visit|mdast-util-|micromark|decode-named-character-reference|character-entities|property-information|space-separated-tokens|comma-separated-tokens|hast-util-|web-namespaces|vfile|trough|bail|is-plain-obj|unified-|vfile-message|unist-util-|mdast-util-|axios|devlop)/.*)'
  ],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.{js,jsx}', '<rootDir>/src/**/*.{spec,test}.{js,jsx}', '<rootDir>/__tests__/**/*.{js,jsx}'],
  moduleFileExtensions: ['js', 'jsx', 'json', 'node'],
  // 环境变量，模拟Vite的环境变量
  globals: {
    'import.meta': {
      env: {
        VITE_APP_API_URL: 'http://localhost:8888',
        BASE_URL: '/'
      }
    }
  }
};