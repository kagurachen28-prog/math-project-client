# Git Hooks Setup

## Overview

This project uses Git hooks to ensure code quality and test coverage before commits. The pre-commit hook automatically runs unit tests to prevent broken code from being committed.

## Pre-commit Hook

The pre-commit hook runs automatically before each commit and:

1. **Runs all unit tests** - Ensures no failing tests are committed
2. **Exits early on failure** - Uses `--bail` flag to stop on first failure
3. **Provides clear feedback** - Shows success/failure messages

## How It Works

When you run `git commit`, the following happens:

```bash
🧪 Running tests before commit...
# Tests run here...
✅ All tests passed!
✅ Pre-commit checks passed! Proceeding with commit...
```

If tests fail:

```bash
🧪 Running tests before commit...
# Test failures shown...
❌ Tests failed! Please fix the failing tests before committing.
💡 You can run 'npm test' to see the test results in detail.
```

## Configuration

### Husky

The project uses [Husky](https://typicode.github.io/husky/) to manage Git hooks:

- Configuration: `.husky/pre-commit`
- Auto-installs on `npm install` via the `prepare` script

### Lint-staged (Optional)

The project also includes [lint-staged](https://github.com/okonet/lint-staged) configuration for code quality checks:

- Configuration: `.lintstagedrc.json`
- Currently commented out in pre-commit hook
- Can be enabled by uncommenting lines in `.husky/pre-commit`

## Usage

### Normal Commits

Just commit as usual:

```bash
git add .
git commit -m "feat: add new feature"
```

Tests will run automatically.

### Bypassing Hooks (Emergency Only)

If you need to commit work-in-progress without running tests:

```bash
# Option 1: Use the helper script
./commit-no-verify.sh "WIP: debugging issue"

# Option 2: Use git's --no-verify flag
git commit -m "WIP: debugging issue" --no-verify
```

⚠️ **Warning**: Only bypass hooks for work-in-progress commits. Always ensure tests pass before merging to main branches.

## Troubleshooting

### Tests Pass Locally but Fail in Hook

This might happen due to environment differences. Try:

```bash
# Run tests exactly as the hook does
npm test -- --watchAll=false --passWithNoTests --bail
```

### Hook Not Running

Ensure Husky is properly installed:

```bash
npm install
npx husky install
```

### Permission Denied

Make sure the hook is executable:

```bash
chmod +x .husky/pre-commit
```

## Customizing the Hook

Edit `.husky/pre-commit` to customize behavior:

### Enable Linting

Uncomment the lint-staged section:

```bash
echo "🔍 Running code quality checks..."
npx lint-staged
if [ $? -ne 0 ]; then
  echo "❌ Code quality checks failed! Please fix the issues before committing."
  exit 1
fi
```

### Add Custom Checks

Add any custom checks before the commit:

```bash
# Example: Check for console.logs
if grep -r "console.log" src/; then
  echo "⚠️  Warning: console.log statements found"
fi
```

### Change Test Command

Modify the test command to suit your needs:

```bash
# Run only specific tests
npm test -- src/__tests__/utils --watchAll=false

# Run with coverage threshold
npm test -- --coverage --coverageThreshold='{"global":{"branches":80}}'
```

## Best Practices

1. **Keep Tests Fast** - Pre-commit hooks should be quick
2. **Fix Immediately** - Don't bypass failing tests; fix them
3. **Test Locally First** - Run `npm test` before committing
4. **Small Commits** - Smaller commits = faster test runs
5. **Mock External Services** - Tests shouldn't depend on external APIs

## Benefits

- ✅ Prevents broken code from entering the repository
- ✅ Maintains test suite integrity
- ✅ Catches issues early in development
- ✅ Improves team confidence in codebase
- ✅ Reduces CI/CD failures