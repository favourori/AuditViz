const chalk = require('chalk');

class SeverityHelper {
  static getColor(severity) {
    const colors = {
      critical: chalk.red.bold,
      high: chalk.yellow.bold,
      moderate: chalk.blue.bold,
      low: chalk.green.bold,
      info: chalk.gray.bold
    };
    return colors[severity.toLowerCase()] || chalk.white;
  }

  static getEmoji(severity) {
    const emojis = {
      critical: '🔴',
      high: '🟠',
      moderate: '🟡',
      low: '🟢',
      info: '⚪'
    };
    return emojis[severity.toLowerCase()] || '❓';
  }

  static getSeverityLevel(severity) {
    const levels = ['info', 'low', 'moderate', 'high', 'critical'];
    return levels.indexOf(severity.toLowerCase());
  }

  static compareByLevel(a, b) {
    return this.getSeverityLevel(b) - this.getSeverityLevel(a);
  }
}

module.exports = SeverityHelper;
