#!/bin/bash
# Script to commit without running pre-commit hooks
# Use this sparingly when you need to commit work-in-progress

if [ -z "$1" ]; then
  echo "Usage: ./commit-no-verify.sh \"commit message\""
  exit 1
fi

echo "⚠️  Warning: Bypassing pre-commit hooks!"
echo "📝 Committing with message: $1"

git commit -m "$1" --no-verify

if [ $? -eq 0 ]; then
  echo "✅ Commit successful (tests were NOT run)"
else
  echo "❌ Commit failed"
fi