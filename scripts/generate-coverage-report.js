#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

// Ensure we're in the right directory
process.chdir(path.join(__dirname, '..'));

console.log(`${colors.cyan}${colors.bright}🧪 Generating Code Coverage Report...${colors.reset}\n`);

// Clean up old coverage files
const coverageDir = 'coverage-reports/coverage';
const reportDir = 'coverage-reports';

// Create directories if they don't exist
if (!fs.existsSync(reportDir)) {
  fs.mkdirSync(reportDir, { recursive: true });
}

// Run tests with coverage
try {
  console.log(`${colors.blue}Running tests with coverage...${colors.reset}`);
  execSync('npm test -- --coverage --watchAll=false', { stdio: 'inherit' });
} catch (error) {
  console.error(`${colors.red}Tests failed or coverage generation encountered errors${colors.reset}`);
  // Continue to generate report even if tests fail
}

// Check if coverage was generated
const coverageSummaryPath = path.join(coverageDir, 'coverage-summary.json');
if (!fs.existsSync(coverageSummaryPath)) {
  console.error(`${colors.red}Coverage summary not found. Make sure tests ran successfully.${colors.reset}`);
  process.exit(1);
}

// Read coverage summary
const coverageSummary = JSON.parse(fs.readFileSync(coverageSummaryPath, 'utf8'));
const total = coverageSummary.total;

// Generate timestamp
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];

// Create coverage report object
const report = {
  timestamp: new Date().toISOString(),
  coverage: {
    statements: total.statements.pct,
    branches: total.branches.pct,
    functions: total.functions.pct,
    lines: total.lines.pct
  },
  details: {
    statements: total.statements,
    branches: total.branches,
    functions: total.functions,
    lines: total.lines
  }
};

// Save current coverage to history
const historyDir = path.join(reportDir, 'history');
if (!fs.existsSync(historyDir)) {
  fs.mkdirSync(historyDir, { recursive: true });
}

const historyFile = path.join(historyDir, 'coverage-history.json');
let history = [];
if (fs.existsSync(historyFile)) {
  history = JSON.parse(fs.readFileSync(historyFile, 'utf8'));
}
history.push(report);
// Keep only last 30 entries
if (history.length > 30) {
  history = history.slice(-30);
}
fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));

// Copy HTML report to a timestamped directory
const htmlReportDir = path.join(reportDir, 'html', timestamp);
if (fs.existsSync(path.join(coverageDir, 'lcov-report'))) {
  fs.cpSync(path.join(coverageDir, 'lcov-report'), htmlReportDir, { recursive: true });
  
  // Also copy to 'latest' for easy access
  const latestDir = path.join(reportDir, 'html', 'latest');
  if (fs.existsSync(latestDir)) {
    fs.rmSync(latestDir, { recursive: true });
  }
  fs.cpSync(path.join(coverageDir, 'lcov-report'), latestDir, { recursive: true });
}

// Generate a simple dashboard HTML
const dashboardContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Coverage Report Dashboard</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
            color: #333;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            padding: 30px;
        }
        h1 {
            color: #1890ff;
            margin-bottom: 30px;
        }
        .metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .metric {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            text-align: center;
            border: 2px solid transparent;
            transition: all 0.3s ease;
        }
        .metric:hover {
            border-color: #1890ff;
            transform: translateY(-2px);
        }
        .metric-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 10px;
        }
        .metric-value {
            font-size: 36px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .metric-detail {
            font-size: 12px;
            color: #999;
        }
        .good { color: #52c41a; }
        .warning { color: #faad14; }
        .bad { color: #f5222d; }
        .actions {
            display: flex;
            gap: 15px;
            margin-top: 30px;
            flex-wrap: wrap;
        }
        .btn {
            padding: 10px 20px;
            border-radius: 4px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.3s ease;
            display: inline-block;
        }
        .btn-primary {
            background: #1890ff;
            color: white;
        }
        .btn-primary:hover {
            background: #40a9ff;
        }
        .btn-secondary {
            background: #f0f0f0;
            color: #333;
        }
        .btn-secondary:hover {
            background: #e0e0e0;
        }
        .timestamp {
            color: #999;
            font-size: 14px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📊 Code Coverage Report</h1>
        
        <div class="metrics">
            <div class="metric">
                <div class="metric-label">Statements</div>
                <div class="metric-value ${getColorClass(report.coverage.statements)}">${report.coverage.statements.toFixed(2)}%</div>
                <div class="metric-detail">${report.details.statements.covered} / ${report.details.statements.total}</div>
            </div>
            
            <div class="metric">
                <div class="metric-label">Branches</div>
                <div class="metric-value ${getColorClass(report.coverage.branches)}">${report.coverage.branches.toFixed(2)}%</div>
                <div class="metric-detail">${report.details.branches.covered} / ${report.details.branches.total}</div>
            </div>
            
            <div class="metric">
                <div class="metric-label">Functions</div>
                <div class="metric-value ${getColorClass(report.coverage.functions)}">${report.coverage.functions.toFixed(2)}%</div>
                <div class="metric-detail">${report.details.functions.covered} / ${report.details.functions.total}</div>
            </div>
            
            <div class="metric">
                <div class="metric-label">Lines</div>
                <div class="metric-value ${getColorClass(report.coverage.lines)}">${report.coverage.lines.toFixed(2)}%</div>
                <div class="metric-detail">${report.details.lines.covered} / ${report.details.lines.total}</div>
            </div>
        </div>
        
        <div class="actions">
            <a href="html/latest/index.html" class="btn btn-primary">View Detailed Report</a>
            <a href="history/coverage-history.json" class="btn btn-secondary">View History (JSON)</a>
        </div>
        
        <div class="timestamp">Generated: ${new Date().toLocaleString()}</div>
    </div>
</body>
</html>`;

function getColorClass(percentage) {
  if (percentage >= 80) return 'good';
  if (percentage >= 50) return 'warning';
  return 'bad';
}

// Write dashboard
fs.writeFileSync(path.join(reportDir, 'index.html'), dashboardContent);

// Clean up old coverage directory if it exists in root
const oldCoverageDir = path.join(process.cwd(), 'coverage');
if (fs.existsSync(oldCoverageDir) && oldCoverageDir !== coverageDir) {
  console.log(`\n${colors.yellow}Cleaning up old coverage directory...${colors.reset}`);
  fs.rmSync(oldCoverageDir, { recursive: true });
}

// Clean up old coverage-dashboard.html if it exists
const oldDashboard = path.join(process.cwd(), 'coverage-dashboard.html');
if (fs.existsSync(oldDashboard)) {
  fs.rmSync(oldDashboard);
}

// Print summary
console.log(`\n${colors.green}${colors.bright}✅ Coverage Report Generated Successfully!${colors.reset}\n`);
console.log(`${colors.cyan}Coverage Summary:${colors.reset}`);
console.log(`  Statements: ${getColoredPercentage(report.coverage.statements)}%`);
console.log(`  Branches:   ${getColoredPercentage(report.coverage.branches)}%`);
console.log(`  Functions:  ${getColoredPercentage(report.coverage.functions)}%`);
console.log(`  Lines:      ${getColoredPercentage(report.coverage.lines)}%`);
console.log(`\n${colors.cyan}Reports saved to:${colors.reset}`);
console.log(`  📁 ${reportDir}/`);
console.log(`  📊 Dashboard: ${reportDir}/index.html`);
console.log(`  📈 Detailed: ${reportDir}/html/latest/index.html`);
console.log(`  📜 History: ${reportDir}/history/coverage-history.json`);

function getColoredPercentage(pct) {
  const color = pct >= 80 ? colors.green : pct >= 50 ? colors.yellow : colors.red;
  return `${color}${pct.toFixed(2)}${colors.reset}`;
}

// Open dashboard if requested
if (process.argv.includes('--open')) {
  const openCmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  execSync(`${openCmd} ${path.join(reportDir, 'index.html')}`);
}