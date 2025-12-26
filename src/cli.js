#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const ora = require('ora');
const PackageManagerDetector = require('./scanners/detector');
const Normalizer = require('./parsers/normalizer');
const Dashboard = require('./visualizers/dashboard');
const TableView = require('./visualizers/table');
const History = require('./storage/history');
const Fixer = require('./utils/fixer');

const program = new Command();

program
  .name('auditviz')
  .description('Dependency vulnerability scanner with visual intelligence')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan project for vulnerabilities')
  .option('-p, --path <path>', 'Project path', process.cwd())
  .option('-s, --severity <level>', 'Minimum severity (low, moderate, high, critical)', 'low')
  .option('--prod-only', 'Only scan production dependencies')
  .option('--json', 'Output as JSON')
  .option('--save', 'Save scan results to history')
  .action(async (options) => {
    const spinner = ora('Detecting package manager...').start();
    
    try {
      // Auto-detect package manager
      const { scanner, type } = PackageManagerDetector.getScanner(options.path);
      spinner.text = `Found ${type} project. Scanning dependencies...`;
      
      const rawResults = await scanner.scan(options.prodOnly);
      
      spinner.text = 'Analyzing vulnerabilities...';
      
      // Normalize results
      const normalizer = new Normalizer();
      const normalized = normalizer.normalize(rawResults, type);
      
      // Filter by severity
      const filtered = normalizer.filterBySeverity(normalized, options.severity);
      
      spinner.succeed(`Scan complete! (${type})`);
      
      // Save to history if requested
      if (options.save) {
        const history = new History();
        history.save(filtered);
        console.log(chalk.gray('\n✓ Results saved to history\n'));
      }
      
      // Output
      if (options.json) {
        console.log(JSON.stringify(filtered, null, 2));
      } else {
        // Show dashboard
        const dashboard = new Dashboard();
        dashboard.render(filtered);
        
        // Show detailed table
        const table = new TableView();
        table.render(filtered);
        
        // Show fix suggestions
        if (filtered.vulnerabilities.length > 0) {
          Fixer.printFixSuggestions(filtered);
        }
      }
      
      // Exit with appropriate code
      process.exit(filtered.critical > 0 || filtered.high > 0 ? 1 : 0);
      
    } catch (error) {
      spinner.fail('Scan failed');
      console.error(chalk.red(`\nError: ${error.message}`));
      
      // Show helpful message about supported package managers
      if (error.message.includes('No supported package manager detected')) {
        console.log(chalk.yellow('\nSupported package managers:'));
        PackageManagerDetector.getSupportedManagers().forEach(mgr => {
          console.log(chalk.gray(`  • ${mgr.name}: ${mgr.lockFile}`));
        });
      }
      
      process.exit(1);
    }
  });

program
  .command('history')
  .description('View scan history')
  .option('-n, --last <count>', 'Show last N scans', '5')
  .action((options) => {
    const history = new History();
    const scans = history.getRecent(parseInt(options.last));
    
    if (scans.length === 0) {
      console.log(chalk.yellow('No scan history found. Run a scan with --save to start tracking.'));
      return;
    }
    
    console.log(chalk.bold('\n📊 Scan History\n'));
    scans.forEach((scan, index) => {
      const date = new Date(scan.timestamp).toLocaleString();
      const total = scan.critical + scan.high + scan.moderate + scan.low;
      console.log(`${index + 1}. ${chalk.gray(date)} - ${total} vulnerabilities (${chalk.red(scan.critical)} critical, ${chalk.yellow(scan.high)} high)`);
    });
    console.log();
  });

program.parse();
