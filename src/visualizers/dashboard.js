const chalk = require('chalk');
const boxen = require('boxen');

class Dashboard {
  render(results) {
    const { totalVulnerabilities, critical, high, moderate, low, info } = results;

    // Create severity bar chart
    const maxCount = Math.max(critical, high, moderate, low, info, 1);
    const barWidth = 40;

    const createBar = (count, color) => {
      const filled = Math.round((count / maxCount) * barWidth);
      const empty = barWidth - filled;
      return color('█'.repeat(filled)) + chalk.gray('░'.repeat(empty));
    };

    // Overall status
    let status = '🟢 All good!';
    let statusColor = chalk.green;
    
    if (critical > 0) {
      status = '🔴 Critical vulnerabilities found!';
      statusColor = chalk.red.bold;
    } else if (high > 0) {
      status = '🟠 High severity vulnerabilities found';
      statusColor = chalk.yellow.bold;
    } else if (moderate > 0) {
      status = '🟡 Moderate vulnerabilities detected';
      statusColor = chalk.yellow;
    } else if (low > 0) {
      status = '🟢 Low severity issues found';
      statusColor = chalk.green;
    }

    const content = `
${statusColor(status)}

Total Vulnerabilities: ${chalk.bold(totalVulnerabilities)}

${chalk.red.bold('Critical')}  ${critical.toString().padStart(4)}  ${createBar(critical, chalk.red)}
${chalk.yellow.bold('High')}      ${high.toString().padStart(4)}  ${createBar(high, chalk.yellow)}
${chalk.blue.bold('Moderate')}  ${moderate.toString().padStart(4)}  ${createBar(moderate, chalk.blue)}
${chalk.green.bold('Low')}       ${low.toString().padStart(4)}  ${createBar(low, chalk.green)}
${chalk.gray.bold('Info')}      ${info.toString().padStart(4)}  ${createBar(info, chalk.gray)}
    `.trim();

    console.log('\n' + boxen(content, {
      padding: 1,
      margin: 1,
      borderStyle: 'round',
      borderColor: critical > 0 ? 'red' : high > 0 ? 'yellow' : 'green'
    }));

    // Quick stats
    const directCount = results.vulnerabilities.filter(v => v.isDirect).length;
    const fixableCount = results.vulnerabilities.filter(v => v.fixedVersion !== 'none').length;

    console.log(chalk.bold('\n📊 Quick Stats:'));
    console.log(`   Direct dependencies affected: ${chalk.cyan(directCount)}`);
    console.log(`   Auto-fixable: ${chalk.cyan(fixableCount)}`);
    console.log();
  }
}

module.exports = Dashboard;
