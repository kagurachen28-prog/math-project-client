// babel.config.js
module.exports = {
  presets: [
    ['@babel/preset-env', { 
      targets: { node: 'current' },
      // 添加ES模块支持
      modules: 'commonjs'
    }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [
    // 添加对import.meta.env的支持
    function () {
      return {
        visitor: {
          MetaProperty(path) {
            if (path.node.meta.name === 'import' && path.node.property.name === 'meta') {
              path.replaceWithSourceString('({ env: process.env })');
            }
          },
        },
      };
    },
    // 支持class properties语法
    '@babel/plugin-proposal-class-properties',
    // 支持可选链操作符
    '@babel/plugin-proposal-optional-chaining',
    // 将动态导入转换为require
    'babel-plugin-dynamic-import-node'
  ],
  // 测试环境特定配置
  env: {
    test: {
      plugins: [
        // 支持动态导入
        'dynamic-import-node'
      ]
    }
  }
};
