#!/usr/bin/env node

/**
 * Test Runner Helper Script
 * 
 * Usage:
 *   node test-runner.js              # Show menu
 *   node test-runner.js all          # Run all tests
 *   node test-runner.js utils        # Run utility tests
 *   node test-runner.js components   # Run component tests
 *   node test-runner.js coverage     # Run with coverage
 */

const { execSync } = require('child_process');

const commands = {
  all: 'npm test -- --no-coverage',
  utils: 'npm test -- src/__tests__/utils --no-coverage',
  components: 'npm test -- src/__tests__/components --no-coverage',
  coverage: 'npm test -- --coverage',
  watch: 'npm test -- --watch',
  example: 'npm test -- src/__tests__/example.test.js --no-coverage',
};

const runCommand = (cmd) => {
  console.log(`\n🚀 Running: ${cmd}\n`);
  try {
    execSync(cmd, { stdio: 'inherit' });
  } catch (error) {
    console.error('\n❌ Test failed\n');
    process.exit(1);
  }
};

const showMenu = () => {
  console.log(`
📋 Math Project Test Runner
===========================

Available commands:
  all        - Run all tests
  utils      - Run utility tests only
  components - Run component tests only
  coverage   - Run tests with coverage report
  watch      - Run tests in watch mode
  example    - Run example test only

Usage: node test-runner.js [command]
`);
};

const main = () => {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    showMenu();
    return;
  }

  if (commands[command]) {
    runCommand(commands[command]);
  } else {
    console.error(`\n❌ Unknown command: ${command}\n`);
    showMenu();
    process.exit(1);
  }
};

main();