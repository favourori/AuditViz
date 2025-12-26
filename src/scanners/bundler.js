const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class BundlerScanner {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  async scan(prodOnly = false) {
    // Check if Gemfile.lock exists
    const lockFile = path.join(this.projectPath, 'Gemfile.lock');
    if (!fs.existsSync(lockFile)) {
      throw new Error('Gemfile.lock not found. Run bundle install first.');
    }

    try {
      // Check if bundler-audit is installed
      try {
        execSync('bundle-audit --version', { stdio: 'pipe' });
      } catch (error) {
        throw new Error('bundler-audit not found. Install it with: gem install bundler-audit');
      }

      const command = 'bundle-audit check --format json';
      
      const result = execSync(command, {
        cwd: this.projectPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });

      return JSON.parse(result);
    } catch (error) {
      // bundler-audit returns non-zero exit code when vulnerabilities are found
      if (error.stdout) {
        try {
          return JSON.parse(error.stdout);
        } catch (parseError) {
          // bundler-audit might not support JSON in older versions
          throw new Error('Failed to parse bundler-audit output. Make sure bundler-audit supports --format json');
        }
      }
      
      if (error.message.includes('bundler-audit not found')) {
        throw error;
      }
      
      throw new Error(`bundler-audit failed: ${error.message}`);
    }
  }

  static isRubyProject(projectPath) {
    return fs.existsSync(path.join(projectPath, 'Gemfile')) ||
           fs.existsSync(path.join(projectPath, 'Gemfile.lock'));
  }
}

module.exports = BundlerScanner;
