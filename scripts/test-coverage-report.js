#!/usr/bin/env node

/**
 * Test Coverage Report Generator
 * Generates a comprehensive test coverage report with visualizations
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

// Coverage thresholds
const THRESHOLDS = {
  statements: 80,
  branches: 70,
  functions: 80,
  lines: 80,
};

function getColorForCoverage(percentage) {
  if (percentage >= 80) return colors.green;
  if (percentage >= 60) return colors.yellow;
  return colors.red;
}

function generateCoverageReport() {
  console.log(`${colors.blue}${colors.bright}📊 Generating Test Coverage Report...${colors.reset}\n`);

  try {
    // Run tests with coverage
    console.log('Running tests with coverage...');
    execSync('npm test -- --coverage --coverageReporters=json-summary --coverageReporters=html --coverageReporters=text', {
      stdio: 'inherit'
    });

    // Read coverage summary
    const coveragePath = path.join(__dirname, '..', 'coverage', 'coverage-summary.json');
    if (!fs.existsSync(coveragePath)) {
      console.error(`${colors.red}❌ Coverage file not found. Make sure tests ran successfully.${colors.reset}`);
      process.exit(1);
    }

    const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
    const total = coverage.total;

    // Display coverage summary
    console.log(`\n${colors.bright}📈 Coverage Summary${colors.reset}`);
    console.log('═'.repeat(50));

    const metrics = ['statements', 'branches', 'functions', 'lines'];
    metrics.forEach(metric => {
      const percentage = total[metric].pct;
      const color = getColorForCoverage(percentage);
      const threshold = THRESHOLDS[metric];
      const status = percentage >= threshold ? '✅' : '❌';
      
      console.log(
        `${metric.padEnd(12)}: ${color}${percentage.toFixed(2)}%${colors.reset} ` +
        `(${total[metric].covered}/${total[metric].total}) ` +
        `${status} ${percentage >= threshold ? 'PASS' : 'FAIL'} (threshold: ${threshold}%)`
      );
    });

    // Generate coverage badge data
    generateBadgeData(total);

    // Generate detailed report
    generateDetailedReport(coverage);

    // Show report location
    console.log(`\n${colors.blue}📂 Detailed HTML report available at:${colors.reset}`);
    console.log(`   ${path.join(__dirname, '..', 'coverage', 'index.html')}`);

    // Check if all thresholds are met
    const allThresholdsMet = metrics.every(metric => total[metric].pct >= THRESHOLDS[metric]);
    
    if (allThresholdsMet) {
      console.log(`\n${colors.green}✅ All coverage thresholds met!${colors.reset}`);
    } else {
      console.log(`\n${colors.yellow}⚠️  Some coverage thresholds not met.${colors.reset}`);
    }

  } catch (error) {
    console.error(`${colors.red}❌ Error generating coverage report:${colors.reset}`, error.message);
    process.exit(1);
  }
}

function generateBadgeData(total) {
  const badgeData = {
    schemaVersion: 1,
    label: 'coverage',
    message: `${total.lines.pct.toFixed(1)}%`,
    color: total.lines.pct >= 80 ? 'brightgreen' : total.lines.pct >= 60 ? 'yellow' : 'red',
  };

  const badgePath = path.join(__dirname, '..', 'coverage', 'badge.json');
  fs.writeFileSync(badgePath, JSON.stringify(badgeData, null, 2));
  console.log(`\n${colors.blue}🏷️  Badge data saved to: ${badgePath}${colors.reset}`);
}

function generateDetailedReport(coverage) {
  const reportPath = path.join(__dirname, '..', 'coverage', 'coverage-report.md');
  const date = new Date().toISOString().split('T')[0];
  
  let report = `# Test Coverage Report\n\n`;
  report += `📅 Generated on: ${date}\n\n`;
  
  // Summary section
  report += `## Summary\n\n`;
  report += `| Metric | Coverage | Covered/Total | Threshold | Status |\n`;
  report += `|--------|----------|---------------|-----------|--------|\n`;
  
  const total = coverage.total;
  ['statements', 'branches', 'functions', 'lines'].forEach(metric => {
    const percentage = total[metric].pct;
    const threshold = THRESHOLDS[metric];
    const status = percentage >= threshold ? '✅ PASS' : '❌ FAIL';
    
    report += `| ${metric.charAt(0).toUpperCase() + metric.slice(1)} | ${percentage.toFixed(2)}% | ${total[metric].covered}/${total[metric].total} | ${threshold}% | ${status} |\n`;
  });
  
  // File details
  report += `\n## File Coverage\n\n`;
  report += `| File | Statements | Branches | Functions | Lines |\n`;
  report += `|------|------------|----------|-----------|-------|\n`;
  
  // Sort files by line coverage
  const files = Object.entries(coverage)
    .filter(([key]) => key !== 'total')
    .sort(([, a], [, b]) => a.lines.pct - b.lines.pct);
  
  files.forEach(([file, data]) => {
    const fileName = file.replace(process.cwd(), '.');
    report += `| ${fileName} | ${data.statements.pct.toFixed(1)}% | ${data.branches.pct.toFixed(1)}% | ${data.functions.pct.toFixed(1)}% | ${data.lines.pct.toFixed(1)}% |\n`;
  });
  
  // Uncovered files
  const uncoveredFiles = files.filter(([, data]) => data.lines.pct < 50);
  if (uncoveredFiles.length > 0) {
    report += `\n## ⚠️ Files Needing Attention (< 50% coverage)\n\n`;
    uncoveredFiles.forEach(([file, data]) => {
      const fileName = file.replace(process.cwd(), '.');
      report += `- ${fileName} (${data.lines.pct.toFixed(1)}%)\n`;
    });
  }
  
  fs.writeFileSync(reportPath, report);
  console.log(`\n${colors.blue}📄 Detailed report saved to: ${reportPath}${colors.reset}`);
}

// Run the report generator
generateCoverageReport();