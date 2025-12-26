const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class PnpmScanner {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  async scan(prodOnly = false) {
    // Check if pnpm-lock.yaml exists
    const lockFile = path.join(this.projectPath, 'pnpm-lock.yaml');
    if (!fs.existsSync(lockFile)) {
      throw new Error('pnpm-lock.yaml not found. Run pnpm install first.');
    }

    try {
      const auditFlags = ['--json'];
      if (prodOnly) {
        auditFlags.push('--prod');
      }

      const command = `pnpm audit ${auditFlags.join(' ')}`;
      const result = execSync(command, {
        cwd: this.projectPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return JSON.parse(result);
    } catch (error) {
      // pnpm audit returns non-zero exit code when vulnerabilities are found
      if (error.stdout) {
        try {
          return JSON.parse(error.stdout);
        } catch (parseError) {
          throw new Error('Failed to parse pnpm audit output');
        }
      }
      throw new Error(`pnpm audit failed: ${error.message}`);
    }
  }

  static isPnpmProject(projectPath) {
    return fs.existsSync(path.join(projectPath, 'pnpm-lock.yaml'));
  }
}

module.exports = PnpmScanner;
