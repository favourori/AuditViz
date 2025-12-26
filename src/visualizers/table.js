const chalk = require('chalk');
const Table = require('cli-table3');

class TableView {
  render(results) {
    if (results.vulnerabilities.length === 0) {
      console.log(chalk.green('✨ No vulnerabilities found!\n'));
      return;
    }

    console.log(chalk.bold('🔍 Detailed Vulnerabilities:\n'));

    // Group by severity
    const grouped = {
      critical: [],
      high: [],
      moderate: [],
      low: [],
      info: []
    };

    results.vulnerabilities.forEach(vuln => {
      grouped[vuln.severity].push(vuln);
    });

    // Render each severity group
    Object.entries(grouped).forEach(([severity, vulns]) => {
      if (vulns.length === 0) return;

      const severityColors = {
        critical: chalk.red.bold,
        high: chalk.yellow.bold,
        moderate: chalk.blue.bold,
        low: chalk.green.bold,
        info: chalk.gray.bold
      };

      const color = severityColors[severity];
      console.log(color(`\n${severity.toUpperCase()} (${vulns.length})`));

      const table = new Table({
        head: ['Package', 'Current', 'Fix', 'Title'].map(h => chalk.bold(h)),
        colWidths: [25, 15, 12, 50],
        wordWrap: true,
        style: {
          head: [],
          border: []
        }
      });

      vulns.forEach(vuln => {
        const packageName = vuln.isDirect 
          ? chalk.cyan.bold(vuln.package) 
          : chalk.gray(vuln.package);
        
        const fixStatus = vuln.fixedVersion === 'available'
          ? chalk.green('✓ Yes')
          : chalk.red('✗ No');

        const title = vuln.title.length > 47 
          ? vuln.title.substring(0, 44) + '...'
          : vuln.title;

        table.push([
          packageName,
          chalk.gray(vuln.currentVersion),
          fixStatus,
          title
        ]);

        // Add CVE/URL as sub-row if available
        if (vuln.cve || vuln.url) {
          const info = [];
          if (vuln.cve) info.push(chalk.cyan(`CVE: ${vuln.cve}`));
          if (vuln.url) info.push(chalk.blue.underline(vuln.url));
          
          table.push([
            { colSpan: 4, content: chalk.gray('  ' + info.join(' • ')) }
          ]);
        }
      });

      console.log(table.toString());
    });

    console.log();
  }
}

module.exports = TableView;
