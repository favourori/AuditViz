const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class NpmScanner {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  async scan(prodOnly = false) {
    // Check if package-lock.json exists
    const lockFile = path.join(this.projectPath, 'package-lock.json');
    if (!fs.existsSync(lockFile)) {
      throw new Error('package-lock.json not found. Run npm install first.');
    }

    try {
      const auditFlags = ['--json'];
      if (prodOnly) {
        auditFlags.push('--production');
      }

      const command = `npm audit ${auditFlags.join(' ')}`;
      const result = execSync(command, {
        cwd: this.projectPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return JSON.parse(result);
    } catch (error) {
      // npm audit returns non-zero exit code when vulnerabilities are found
      // but we still want the JSON output
      if (error.stdout) {
        try {
          return JSON.parse(error.stdout);
        } catch (parseError) {
          throw new Error('Failed to parse npm audit output');
        }
      }
      throw new Error(`npm audit failed: ${error.message}`);
    }
  }

  static isNpmProject(projectPath) {
    return fs.existsSync(path.join(projectPath, 'package.json'));
  }
}

module.exports = NpmScanner;
