const fs = require('fs');
const path = require('path');
const os = require('os');

class History {
  constructor() {
    this.historyDir = path.join(os.homedir(), '.auditviz');
    this.historyFile = path.join(this.historyDir, 'history.json');
    this.ensureHistoryDir();
  }

  ensureHistoryDir() {
    if (!fs.existsSync(this.historyDir)) {
      fs.mkdirSync(this.historyDir, { recursive: true });
    }
  }

  save(scanResults) {
    let history = [];
    
    if (fs.existsSync(this.historyFile)) {
      const content = fs.readFileSync(this.historyFile, 'utf-8');
      history = JSON.parse(content);
    }

    // Store simplified version for history
    const entry = {
      timestamp: scanResults.timestamp,
      totalVulnerabilities: scanResults.totalVulnerabilities,
      critical: scanResults.critical,
      high: scanResults.high,
      moderate: scanResults.moderate,
      low: scanResults.low,
      info: scanResults.info,
      packageManager: scanResults.packageManager
    };

    history.unshift(entry);

    // Keep last 50 scans
    if (history.length > 50) {
      history = history.slice(0, 50);
    }

    fs.writeFileSync(this.historyFile, JSON.stringify(history, null, 2));
  }

  getRecent(count = 5) {
    if (!fs.existsSync(this.historyFile)) {
      return [];
    }

    const content = fs.readFileSync(this.historyFile, 'utf-8');
    const history = JSON.parse(content);

    return history.slice(0, count);
  }

  getAll() {
    if (!fs.existsSync(this.historyFile)) {
      return [];
    }

    const content = fs.readFileSync(this.historyFile, 'utf-8');
    return JSON.parse(content);
  }

  clear() {
    if (fs.existsSync(this.historyFile)) {
      fs.unlinkSync(this.historyFile);
    }
  }
}

module.exports = History;
