# Math++ 开发者指南

## 目录
1. [项目概述](#项目概述)
2. [技术栈](#技术栈)
3. [项目架构](#项目架构)
4. [开发规范](#开发规范)
5. [核心功能实现](#核心功能实现)
6. [API 接口规范](#api-接口规范)
7. [开发工具和调试](#开发工具和调试)
8. [部署指南](#部署指南)

## 项目概述

Math++ 是一个全面的数学学习和竞赛准备平台，提供以下核心功能：
- 知识点系统
- 练习系统
- 在线考试
- 竞赛资源
- 个人中心

## 技术栈

### 核心依赖
- React 19.1.0
- React Router DOM 7.5.0
- Ant Design 5.24.6
- Ant Design Pro Components 2.8.7
- KaTeX 0.16.21 (数学公式渲染)
- Marked 15.0.8 (Markdown解析)
- Highlight.js 11.11.1 (代码高亮)
- Axios 1.8.4 (HTTP客户端)

### 开发环境要求
- Node.js >= 14.0.0
- npm >= 6.14.0

## 项目架构

### 目录结构
```
src/
├── api/                    # API 接口封装
│   └── mathService.js      # 数学相关的API服务
├── components/            
│   ├── common/            # 通用组件
│   ├── ErrorPages/        # 错误页面组件
│   └── *.jsx             # 功能组件
├── i18n/                  # 国际化资源
│   └── locales/          # 语言文件
└── *.(jsx|css)           # 页面级组件
```

### 核心组件说明

#### 1. 认证系统
- `Login.jsx`: 登录组件
  - 支持账号密码和手机号登录
  - Token 基于 JWT
  - 自动登录处理

#### 2. 路由系统
- `MainApp.jsx`: 主应用路由
  - 路由鉴权
  - 动态菜单生成
  - 布局管理

#### 3. 数学内容渲染系统
- `FormulaUtils.jsx`: 公式渲染工具
  - LaTeX 解析
  - KaTeX 渲染
  - 数学公式优化

#### 4. 考试系统
- `OnlineExam.jsx`: 在线考试组件
  - 计时器实现
  - 自动保存
  - 防作弊机制
  - 全屏模式

## 开发规范

### 1. UI 组件使用规范

#### Ant Design 组件优先
- ✅ 优先使用 Ant Design 提供的组件
- ❌ 避免自定义基础组件
- ✅ 使用 ProComponents 提供的高级组件
- ❌ 不要重复造轮子

```jsx
// 正确示例
import { Button, Space } from 'antd';

// 错误示例
const CustomButton = styled.button`
  // 自定义样式
`;
```

#### 样式处理
- ✅ 使用 Ant Design 的主题定制功能
- ✅ 使用 token 系统进行样式配置
- ❌ 避免直接写 CSS（除非特殊情况）
- ✅ 必要时使用 CSS Modules

```jsx
// 正确示例
const { token } = theme.useToken();
const containerStyle = {
  padding: token.padding,
  backgroundColor: token.colorBgContainer
};
```

### 2. 代码组织规范

#### 文件结构
- ✅ 按功能模块组织文件
- ✅ 组件文件使用 PascalCase 命名
- ✅ 工具文件使用 camelCase 命名
- ✅ 使用 TypeScript（推荐）

#### 组件结构
```jsx
import { useState, useEffect } from 'react';
import { Card, message } from 'antd';
import { useToken } from 'antd/es/theme';

const MyComponent = () => {
  // 1. Hooks
  const { token } = useToken();
  const [data, setData] = useState([]);

  // 2. 副作用
  useEffect(() => {
    fetchData();
  }, []);

  // 3. 事件处理
  const handleEvent = async () => {
    try {
      // 处理逻辑
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 4. 渲染
  return (
    <Card style={{ padding: token.padding }}>
      {/* 内容 */}
    </Card>
  );
};
```

## 核心功能实现

### 数据流
1. API调用层 (`mathService.js`)
2. 拦截器处理 (认证、错误处理)
3. 组件数据获取
4. 状态更新与渲染

### 数学公式渲染流程
```javascript
markdown -> remark-math -> rehype-katex -> HTML
```

### 状态管理
- 使用 React Hooks 进行状态管理
- 组件级状态: useState
- 副作用处理: useEffect
- 上下文共享: useContext

## API 接口规范

### 基础配置
- 基础URL: `http://localhost:8888/api`
- 认证方式: Bearer Token
- 响应格式: JSON

### 主要接口

#### 1. 认证接口
```
POST /login
请求体: { email: string, password: string }
响应: { success: boolean, token: string }
```

#### 2. 知识点接口
```
GET /knowledge/category/list
GET /knowledge/category/formula/list
```

#### 3. 试题接口
```
GET /problems/category/problem/list
```

#### 4. 考试接口
```
GET /exam/random
```

#### 5. 竞赛接口
```
GET /competitions/list
GET /competitions/detail
```

### 数据类型定义

#### 知识点(Formula)
```typescript
interface Formula {
  id: string;
  title: string;
  description: string;
  category: string;
  detailedDescription: {
    language: 'en' | 'cn';
    content: string;
  }[];
  examples: Example[];
}
```

#### 试题(Problem)
```typescript
interface Problem {
  id: string;
  problem_index: number;
  question: string;
  options: Record<string, string>;
  answer: string;
  difficulty: number;
}
```

#### 竞赛(Competition)
```typescript
interface Competition {
  abbreviation: string;
  title_cn: string;
  title_en: string;
  country: string;
  description_cn: string;
  description_en: string;
}
```

## 开发工具和调试

### 环境设置
1. 安装依赖
```bash
npm install
```

2. 环境变量配置
```
REACT_APP_API_BASE=http://localhost:8888/api
```

3. 启动开发服务器
```bash
npm start
```

### 调试技巧

#### 公式渲染问题排查
- 检查 LaTeX 语法
- 验证 KaTeX 支持的命令
- 查看渲染错误日志

#### 认证问题排查
- 检查 Token 格式
- 验证 Token 有效性
- 确认请求头设置

#### 性能优化
- 使用 React DevTools 分析组件重渲染
- 检查不必要的副作用
- 优化数据缓存策略

## 部署指南

### 环境部署
```bash
# 开发环境
npm start

# 测试环境
npm test

# 生产环境
npm run build
```

### 部署检查清单
- [ ] 环境变量配置
- [ ] API 地址验证
- [ ] 静态资源优化
- [ ] 错误监控配置
- [ ] 性能监控配置

## 常见问题解决方案

### 1. 公式渲染问题
- 检查 LaTeX 语法正确性
- 确保使用支持的 KaTeX 命令
- 查看控制台错误信息

### 2. 性能优化
- 实现组件懒加载
- 使用 useMemo 和 useCallback
- 优化大列表渲染

### 3. 错误处理
- 统一使用 message 组件显示错误
- 实现全局错误边界
- 添加错误日志记录

## 贡献指南

### Git 提交规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式
- refactor: 重构
- test: 测试
- chore: 构建过程或辅助工具的变动

### 代码审查清单
- [ ] 符合编码规范
- [ ] 测试覆盖
- [ ] 文档更新
- [ ] 性能考虑
- [ ] 安全检查

## 维护者

如有问题，请联系项目维护者。