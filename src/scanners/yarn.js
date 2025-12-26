const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class YarnScanner {
  constructor(projectPath) {
    this.projectPath = projectPath;
  }

  async scan(prodOnly = false) {
    // Check if yarn.lock exists
    const lockFile = path.join(this.projectPath, 'yarn.lock');
    if (!fs.existsSync(lockFile)) {
      throw new Error('yarn.lock not found. Run yarn install first.');
    }

    try {
      const auditFlags = ['--json'];
      if (prodOnly) {
        auditFlags.push('--groups', 'dependencies');
      }

      const command = `yarn npm audit ${auditFlags.join(' ')}`;
      const result = execSync(command, {
        cwd: this.projectPath,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe']
      });

      // Yarn outputs NDJSON (newline-delimited JSON)
      const lines = result.trim().split('\n');
      const advisories = lines
        .filter(line => line.trim())
        .map(line => JSON.parse(line))
        .filter(obj => obj.type === 'auditAdvisory');

      return this.convertYarnFormat(advisories);
    } catch (error) {
      // Try yarn audit (classic) as fallback
      try {
        const result = execSync('yarn audit --json', {
          cwd: this.projectPath,
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'pipe']
        });

        const lines = result.trim().split('\n');
        const data = lines
          .filter(line => line.trim())
          .map(line => JSON.parse(line))
          .find(obj => obj.type === 'auditSummary');

        return data ? data.data : { advisories: {} };
      } catch (fallbackError) {
        if (error.stdout) {
          try {
            const lines = error.stdout.trim().split('\n');
            const advisories = lines
              .filter(line => line.trim())
              .map(line => JSON.parse(line))
              .filter(obj => obj.type === 'auditAdvisory');
            return this.convertYarnFormat(advisories);
          } catch (parseError) {
            throw new Error('Failed to parse yarn audit output');
          }
        }
        throw new Error(`yarn audit failed: ${error.message}`);
      }
    }
  }

  convertYarnFormat(advisories) {
    // Convert yarn format to npm-like format
    const vulnerabilities = {};
    
    advisories.forEach(item => {
      const advisory = item.data.advisory;
      const resolution = item.data.resolution;
      
      vulnerabilities[advisory.module_name] = {
        severity: advisory.severity,
        via: [{
          title: advisory.title,
          url: advisory.url,
          cve: advisory.cves && advisory.cves.length > 0 ? advisory.cves[0] : null,
          source: advisory.id
        }],
        range: advisory.vulnerable_versions || advisory.findings?.[0]?.version,
        fixAvailable: resolution ? true : false,
        isDirect: true, // Yarn doesn't easily provide this info
        effects: []
      };
    });

    return { vulnerabilities };
  }

  static isYarnProject(projectPath) {
    return fs.existsSync(path.join(projectPath, 'yarn.lock'));
  }
}

module.exports = YarnScanner;
