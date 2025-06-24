# Debug Menu Guide

## Overview

The Debug Menu is accessible via the bug icon (🐛) in the top navigation bar. It provides various debugging tools including the Admin Status Debug panel.

## Accessing the Debug Menu

1. Look for the **bug icon (🐛)** in the top-right navigation bar
2. Click on it to open the debug menu dropdown below the icon
3. The menu supports both English and Chinese languages

## Admin Debug Features

Click on **"Admin Debug"** / **"管理员调试"** to open the Admin Status Debug panel.

### Admin Status Debug Panel

The panel opens as a drawer (similar to other debug panels) and shows:

#### Status Overview
- Current admin status with visual indicators
- Green checkmark if admin, info icon if not

#### User Information
- Email address
- User roles (with color-coded tags)
- LocalStorage item count
- SessionStorage item count

#### Token Information
- Token existence status
- Token admin flag
- Token roles
- Token expiry time

#### Quick Actions
- **Check Admin Status** - Runs comprehensive check (outputs to console)
- **Fix Admin Role** - Automatically fixes admin role assignment
- **Force Role Update** - Manually triggers role update events

#### Features
- Auto-refreshes when storage changes
- Manual refresh button in the top-right
- Fully internationalized (EN/中文)
- Consistent UI with other debug panels

## Usage Instructions

### If Admin Dashboard doesn't appear:

1. Click the debug menu (🐛)
2. Go to **Admin Debug** → **Fix Admin Role**
3. If that doesn't work, try **Force Role Update**
4. Check the console for any error messages

### To monitor admin status:

1. Click the debug menu (🐛)
2. Go to **Admin Debug** → Toggle **Show Status Panel** ON
3. The status panel will appear in the bottom-right corner
4. It updates automatically when roles change

## Other Debug Features

The debug menu also includes:
- **LaTeX Rendering** - Test mathematical formula rendering
- **Cards** - Test card components
- **Cache Management** - Clear specific or all cache

## Notes

- Debug features are only available in development mode
- The debug panel preferences are saved in localStorage
- All debug actions are logged to the browser console