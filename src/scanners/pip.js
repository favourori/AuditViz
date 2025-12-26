const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class PipScanner {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  async scan(prodOnly = false) {
    // Check if requirements.txt or Pipfile exists
    const hasRequirements = fs.existsSync(path.join(this.projectPath, 'requirements.txt'));
    const hasPipfile = fs.existsSync(path.join(this.projectPath, 'Pipfile'));
    const hasPipfileLock = fs.existsSync(path.join(this.projectPath, 'Pipfile.lock'));
    const hasPoetryLock = fs.existsSync(path.join(this.projectPath, 'poetry.lock'));

    if (!hasRequirements && !hasPipfile && !hasPipfileLock && !hasPoetryLock) {
      throw new Error('No Python dependency file found (requirements.txt, Pipfile, Pipfile.lock, or poetry.lock)');
    }

    try {
      // Check if pip-audit is installed
      try {
        execSync('pip-audit --version', { stdio: 'pipe' });
      } catch (error) {
        throw new Error('pip-audit not found. Install it with: pip install pip-audit');
      }

      const flags = ['--format=json'];
      
      // pip-audit will auto-detect requirements.txt, Pipfile, etc.
      const command = `pip-audit ${flags.join(' ')}`;
      
      const result = execSync(command, {
        cwd: this.projectPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return JSON.parse(result);
    } catch (error) {
      // pip-audit returns non-zero exit code when vulnerabilities are found
      if (error.stdout) {
        try {
          return JSON.parse(error.stdout);
        } catch (parseError) {
          throw new Error('Failed to parse pip-audit output');
        }
      }
      
      // Check for specific error messages
      if (error.message.includes('pip-audit not found')) {
        throw error;
      }
      
      throw new Error(`pip-audit failed: ${error.message}`);
    }
  }

  static isPythonProject(projectPath) {
    return fs.existsSync(path.join(projectPath, 'requirements.txt')) ||
           fs.existsSync(path.join(projectPath, 'Pipfile')) ||
           fs.existsSync(path.join(projectPath, 'Pipfile.lock')) ||
           fs.existsSync(path.join(projectPath, 'poetry.lock'));
  }
}

module.exports = PipScanner;
