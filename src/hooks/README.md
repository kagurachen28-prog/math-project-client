# Message Hook Migration Guide

## Problem
The antd v5 static `message` function cannot consume context like dynamic theme, causing warnings.

## Solution
Use the `useMessage` hook instead of importing `message` directly from antd.

## Migration Steps

### Before:
```javascript
import { message } from 'antd';

// In component
message.success('Success!');
message.error('Error!');
```

### After:
```javascript
import { useMessage } from '../hooks/useMessage';

// In component
const message = useMessage();
message.success('Success!');
message.error('Error!');
```

## Important Notes
1. The `useMessage` hook must be called inside a functional component
2. The component must be wrapped by the `<App>` component from antd (already done in our main App.jsx)
3. All message methods (success, error, info, warning, loading) work the same way

## Files that need migration
Run this command to find all files using static message:
```bash
grep -r "message\." --include="*.jsx" --include="*.js" src/ | grep -E "(success|error|info|warning|loading)"
```