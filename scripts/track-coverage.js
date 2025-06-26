#!/usr/bin/env node

/**
 * Track Test Coverage Trends
 * Saves coverage history and generates trend reports
 */

const fs = require('fs');
const path = require('path');

const COVERAGE_HISTORY_FILE = path.join(__dirname, '..', 'coverage-history.json');
const COVERAGE_SUMMARY_FILE = path.join(__dirname, '..', 'coverage', 'coverage-summary.json');

// Load or initialize history
function loadHistory() {
  try {
    return JSON.parse(fs.readFileSync(COVERAGE_HISTORY_FILE, 'utf8'));
  } catch {
    return { entries: [] };
  }
}

// Save history
function saveHistory(history) {
  fs.writeFileSync(COVERAGE_HISTORY_FILE, JSON.stringify(history, null, 2));
}

// Load current coverage
function loadCurrentCoverage() {
  try {
    const summary = JSON.parse(fs.readFileSync(COVERAGE_SUMMARY_FILE, 'utf8'));
    return summary.total;
  } catch (error) {
    console.error('Could not load coverage summary:', error.message);
    return null;
  }
}

// Add entry to history
function addHistoryEntry(history, coverage) {
  const entry = {
    date: new Date().toISOString(),
    timestamp: Date.now(),
    coverage: {
      statements: coverage.statements.pct,
      branches: coverage.branches.pct,
      functions: coverage.functions.pct,
      lines: coverage.lines.pct,
    },
    totals: {
      statements: `${coverage.statements.covered}/${coverage.statements.total}`,
      branches: `${coverage.branches.covered}/${coverage.branches.total}`,
      functions: `${coverage.functions.covered}/${coverage.functions.total}`,
      lines: `${coverage.lines.covered}/${coverage.lines.total}`,
    },
  };
  
  history.entries.push(entry);
  
  // Keep only last 30 entries
  if (history.entries.length > 30) {
    history.entries = history.entries.slice(-30);
  }
  
  return history;
}

// Generate trend report
function generateTrendReport(history) {
  if (history.entries.length < 2) {
    return 'Not enough data for trends';
  }
  
  const latest = history.entries[history.entries.length - 1];
  const previous = history.entries[history.entries.length - 2];
  
  const report = [];
  report.push('## Coverage Trend Report\n');
  report.push(`📅 ${new Date(latest.date).toLocaleDateString()}\n`);
  
  // Calculate changes
  const metrics = ['statements', 'branches', 'functions', 'lines'];
  const changes = {};
  
  metrics.forEach(metric => {
    const current = latest.coverage[metric];
    const prev = previous.coverage[metric];
    const change = current - prev;
    changes[metric] = {
      current,
      prev,
      change,
      trend: change > 0 ? '📈' : change < 0 ? '📉' : '→',
    };
  });
  
  // Summary table
  report.push('| Metric | Current | Previous | Change | Trend |');
  report.push('|--------|---------|----------|--------|-------|');
  
  metrics.forEach(metric => {
    const data = changes[metric];
    const changeStr = data.change > 0 ? `+${data.change.toFixed(1)}%` : `${data.change.toFixed(1)}%`;
    report.push(
      `| ${metric.charAt(0).toUpperCase() + metric.slice(1)} | ${data.current.toFixed(1)}% | ${data.prev.toFixed(1)}% | ${changeStr} | ${data.trend} |`
    );
  });
  
  // Overall trend
  const avgChange = metrics.reduce((sum, m) => sum + changes[m].change, 0) / metrics.length;
  report.push(`\n**Overall Trend**: ${avgChange > 0 ? '✅ Improving' : avgChange < 0 ? '⚠️ Declining' : '➡️ Stable'}`);
  
  // Weekly trend
  if (history.entries.length >= 7) {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weekEntries = history.entries.filter(e => e.timestamp > weekAgo);
    
    if (weekEntries.length > 0) {
      const weekStart = weekEntries[0].coverage.lines;
      const weekEnd = latest.coverage.lines;
      const weekChange = weekEnd - weekStart;
      
      report.push(`\n**Weekly Change**: ${weekChange > 0 ? '+' : ''}${weekChange.toFixed(1)}% lines covered`);
    }
  }
  
  // Milestones
  report.push('\n### Coverage Milestones');
  const milestones = [40, 50, 60, 70, 80];
  milestones.forEach(milestone => {
    const reached = latest.coverage.lines >= milestone;
    report.push(`- [${reached ? 'x' : ' '}] ${milestone}% line coverage`);
  });
  
  return report.join('\n');
}

// Generate visualization data
function generateVisualizationData(history) {
  const data = {
    labels: [],
    datasets: {
      statements: [],
      branches: [],
      functions: [],
      lines: [],
    },
  };
  
  // Take last 10 entries for visualization
  const entries = history.entries.slice(-10);
  
  entries.forEach(entry => {
    data.labels.push(new Date(entry.date).toLocaleDateString());
    data.datasets.statements.push(entry.coverage.statements);
    data.datasets.branches.push(entry.coverage.branches);
    data.datasets.functions.push(entry.coverage.functions);
    data.datasets.lines.push(entry.coverage.lines);
  });
  
  return data;
}

// Main function
function main() {
  console.log('📊 Tracking coverage...\n');
  
  // Load current coverage
  const coverage = loadCurrentCoverage();
  if (!coverage) {
    console.error('❌ No coverage data found. Run tests with coverage first.');
    process.exit(1);
  }
  
  // Load history
  const history = loadHistory();
  
  // Add new entry
  const updatedHistory = addHistoryEntry(history, coverage);
  
  // Save updated history
  saveHistory(updatedHistory);
  
  // Generate and display trend report
  const report = generateTrendReport(updatedHistory);
  console.log(report);
  
  // Generate visualization data
  const vizData = generateVisualizationData(updatedHistory);
  fs.writeFileSync(
    path.join(__dirname, '..', 'coverage-trend-data.json'),
    JSON.stringify(vizData, null, 2)
  );
  
  // Update dashboard with latest data
  updateDashboard(coverage, updatedHistory);
  
  console.log('\n✅ Coverage tracking complete!');
  console.log(`📈 View trends at: ${path.join(__dirname, '..', 'coverage-dashboard.html')}`);
}

// Update the HTML dashboard with trend data
function updateDashboard(currentCoverage, history) {
  const dashboardPath = path.join(__dirname, '..', 'coverage-dashboard.html');
  
  try {
    let html = fs.readFileSync(dashboardPath, 'utf8');
    
    // Inject trend data
    const trendScript = `
    <script>
      window.coverageTrendData = ${JSON.stringify(generateVisualizationData(history))};
      window.currentCoverage = ${JSON.stringify(currentCoverage)};
    </script>
    `;
    
    // Insert before closing body tag
    html = html.replace('</body>', `${trendScript}</body>`);
    
    fs.writeFileSync(dashboardPath, html);
  } catch (error) {
    console.warn('Could not update dashboard:', error.message);
  }
}

// Run the script
if (require.main === module) {
  main();
}