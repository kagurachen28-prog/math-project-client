# Math Project Client

## KnowledgeDetailDrawer Component

The KnowledgeDetailDrawer displays detailed information about knowledge points with:

### Features:
- Language switching tabs (English/中文) for descriptions
- Formatted display of examples with:
  - Question text
  - Multiple choice options
  - Solution with math rendering
- Responsive card layout
- Clean math expression rendering

### Data Structure:
```json
{
  "title": "Knowledge Point Title",
  "detailedDescription": [
    {
      "language": "en",
      "content": "English description with $$math$$ expressions"
    },
    {
      "language": "cn",
      "content": "中文描述"
    }
  ],
  "examples": [
    {
      "question": "Example question",
      "options": {
        "A": "Option 1",
        "B": "Option 2"
      },
      "solution": "Solution with $$math$$"
    }
  ]
}
```

### Usage:
```jsx
<KnowledgeDetailDrawer 
  knowledgePoint={knowledgeData} 
  onClose={handleClose}
/>
```
