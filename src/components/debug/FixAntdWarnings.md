# 修复 Antd 组件警告信息指南

## 当前警告信息

在控制台中出现以下警告：

1. `Warning: [antd: Drawer] 'bodyStyle' is deprecated. Please use 'styles.body' instead.`
2. `Warning: [antd: Select] 'bordered' is deprecated. Please use 'variant' instead.`
3. `Warning: Can not find FormContext. Please make sure you wrap Field under Form.`
4. `Uncaught (in promise) Error: Could not establish connection. Receiving end does not exist.`

## 1. Drawer 组件的 bodyStyle 属性已弃用

### 问题
Antd v5 中，`bodyStyle` 属性已被弃用，应使用 `styles.body` 代替。

### 解决方案
将：
```jsx
<Drawer
  bodyStyle={{ padding: '20px' }}
  {...otherProps}
>
  {children}
</Drawer>
```

修改为：
```jsx
<Drawer
  styles={{
    body: { padding: '20px' }
  }}
  {...otherProps}
>
  {children}
</Drawer>
```

### 需要修改的文件
- `src/components/KnowledgeDetailDrawer.jsx`
- `src/components/debug/LaTeXTestPanel.jsx`
- `src/components/debug/CardsTestPanel.jsx`
- `src/pages/problems/ProblemsPage.jsx`
- `src/pages/competitions/CompetitionsPage.jsx`

## 2. Select 组件的 bordered 属性已弃用

### 问题
Antd v5 中，`bordered` 属性已被弃用，应使用 `variant` 代替。

### 解决方案
将：
```jsx
<Select
  bordered={false}
  {...otherProps}
>
  {children}
</Select>
```

修改为：
```jsx
<Select
  variant={bordered ? 'outlined' : 'borderless'}
  {...otherProps}
>
  {children}
</Select>
```

### 需要修改的文件
- `src/components/LanguageSwitcher.jsx`
- `src/components/i18n/CategorySelector.jsx`
- `src/components/i18n/SubcategorySelector.jsx`
- `src/components/i18n/KnowledgePointsBrowser.jsx`

## 3. FormContext 警告

### 问题
当 `Form.Item` 组件没有包含在 `Form` 组件内时，会出现这个警告。

### 解决方案

创建了一个通用的 `FormWrapper` 组件来解决这个问题：

1. 使用 `FormWrapper` 组件：

```jsx
import FormWrapper from '../components/forms/FormWrapper';

// 包装单个 Form.Item
<FormWrapper>
  <Form.Item name="fieldName" label="Field Label">
    <Input />
  </Form.Item>
</FormWrapper>
```

2. 或者直接使用 Form 组件进行包装：

```jsx
<Form style={{ display: 'contents' }}>
  <Form.Item name="fieldName" label="Field Label">
    <Input />
  </Form.Item>
</Form>
```

### 需要修改的文件
所有直接使用 `Form.Item` 但没有包含在 `Form` 组件内的文件：
- `src/components/forms/validation/SchemaFormFields.jsx`
- `src/components/CompetitionExamSelect.jsx`
- `src/components/ExamPermissionModal.jsx`
- 等其他文件

## 4. 连接错误

### 问题
`Uncaught (in promise) Error: Could not establish connection. Receiving end does not exist.`

这个错误通常与浏览器扩展或 Chrome 开发工具相关，不是代码问题。

### 可能的解决方案
1. 禁用不必要的浏览器扩展
2. 使用隐私模式运行应用
3. 检查是否有使用 Chrome 扩展 API 的代码

## 最佳实践

1. **使用新 API**：随着 Antd v5 的发展，始终使用最新的 API 和组件模式。
2. **设置 ESLint 规则**：添加 ESLint 规则来捕获使用弃用 API 的情况。
3. **批量更新**：使用批量搜索和替换来一次性修复类似问题。
4. **定期更新依赖**：保持 antd 和其他依赖包的更新，避免使用过时的 API。

## 其他常见的 Antd v5 迁移问题

1. `icon` 属性在许多组件中已更改为 `avatar` 或其他属性
2. 许多组件现在使用 `children` 而不是 `content` 属性
3. 主题配置方式的变化
4. 许多组件重命名或 API 调整

请参考官方 [Antd v5 迁移指南](https://ant.design/docs/react/migration-v5-cn) 获取更多详细信息。 