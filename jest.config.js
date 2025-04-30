module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': ['babel-jest', { configFile: './babel.config.js' }]
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^antd/es/(.*)$': 'antd/lib/$1'
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(antd|@ant-design|rc-|@babel/runtime|unified|remark-parse|remark-math|remark-rehype|rehype-katex|rehype-stringify|unist-util-visit|mdast-util-|micromark|decode-named-character-reference|character-entities|property-information|space-separated-tokens|comma-separated-tokens|hast-util-|web-namespaces|vfile|trough|bail|is-plain-obj|unified-|vfile-message|unist-util-|mdast-util-)/.*)'
  ],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.{js,jsx}', '<rootDir>/src/**/*.{spec,test}.{js,jsx}'],
  moduleFileExtensions: ['js', 'jsx', 'json', 'node']
};