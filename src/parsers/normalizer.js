class Normalizer {
  normalize(rawResults, packageManager) {
    switch (packageManager) {
      case 'npm':
      case 'yarn':
      case 'pnpm':
        return this.normalizeNpm(rawResults);
      case 'pip':
        return this.normalizePip(rawResults);
      case 'bundler':
        return this.normalizeBundler(rawResults);
      default:
        throw new Error(`Unsupported package manager: ${packageManager}`);
    }
  }

  normalizeNpm(npmAudit) {
    const vulnerabilities = [];
    const severityCounts = {
      critical: 0,
      high: 0,
      moderate: 0,
      low: 0,
      info: 0
    };

    // npm audit v7+ format
    if (npmAudit.vulnerabilities) {
      Object.entries(npmAudit.vulnerabilities).forEach(([packageName, vuln]) => {
        const severity = vuln.severity.toLowerCase();
        severityCounts[severity]++;

        vulnerabilities.push({
          package: packageName,
          severity: severity,
          title: vuln.via[0]?.title || 'Unknown vulnerability',
          description: vuln.via[0]?.source || '',
          currentVersion: vuln.range || 'unknown',
          fixedVersion: vuln.fixAvailable ? 'available' : 'none',
          isDirect: vuln.isDirect,
          cve: vuln.via[0]?.cve || null,
          url: vuln.via[0]?.url || null,
          effects: vuln.effects || []
        });
      });
    }

    return {
      totalVulnerabilities: vulnerabilities.length,
      critical: severityCounts.critical,
      high: severityCounts.high,
      moderate: severityCounts.moderate,
      low: severityCounts.low,
      info: severityCounts.info,
      vulnerabilities,
      timestamp: new Date().toISOString(),
      packageManager: 'npm'
    };
  }

  filterBySeverity(normalized, minSeverity) {
    const severityLevels = ['info', 'low', 'moderate', 'high', 'critical'];
    const minLevel = severityLevels.indexOf(minSeverity.toLowerCase());

    if (minLevel === -1) {
      throw new Error(`Invalid severity level: ${minSeverity}`);
    }

    const filtered = {
      ...normalized,
      vulnerabilities: normalized.vulnerabilities.filter(vuln => {
        const vulnLevel = severityLevels.indexOf(vuln.severity);
        return vulnLevel >= minLevel;
      })
    };

    // Recalculate counts
    filtered.totalVulnerabilities = filtered.vulnerabilities.length;
    filtered.critical = filtered.vulnerabilities.filter(v => v.severity === 'critical').length;
    filtered.high = filtered.vulnerabilities.filter(v => v.severity === 'high').length;
    filtered.moderate = filtered.vulnerabilities.filter(v => v.severity === 'moderate').length;
    filtered.low = filtered.vulnerabilities.filter(v => v.severity === 'low').length;
    filtered.info = filtered.vulnerabilities.filter(v => v.severity === 'info').length;

    return filtered;
  }

  normalizePip(pipAudit) {
    const vulnerabilities = [];
    const severityCounts = {
      critical: 0,
      high: 0,
      moderate: 0,
      low: 0,
      info: 0
    };

    // pip-audit format: { dependencies: [...] }
    if (pipAudit.dependencies) {
      pipAudit.dependencies.forEach(dep => {
        if (!dep.vulns || dep.vulns.length === 0) return;
        
        dep.vulns.forEach(vuln => {
          // Estimate severity based on CVE ID or description keywords
          let severity = 'moderate';
          const desc = (vuln.description || '').toLowerCase();
          const vulnId = vuln.id || '';
          
          if (desc.includes('critical') || desc.includes('remote code execution') || desc.includes('rce') || desc.includes('arbitrary code')) {
            severity = 'critical';
          } else if (desc.includes('high') || desc.includes('sql injection') || desc.includes('authentication') || desc.includes('privilege escalation')) {
            severity = 'high';
          } else if (desc.includes('low') || desc.includes('information disclosure') || desc.includes('minor')) {
            severity = 'low';
          }

          severityCounts[severity]++;

          vulnerabilities.push({
            package: dep.name,
            severity: severity,
            title: vulnId || 'Vulnerability found',
            description: vuln.description ? vuln.description.substring(0, 200) + '...' : '',
            currentVersion: dep.version,
            fixedVersion: vuln.fix_versions && vuln.fix_versions.length > 0 ? vuln.fix_versions[0] : 'none',
            isDirect: true, // pip-audit doesn't distinguish easily
            cve: vulnId && vulnId.startsWith('CVE-') ? vulnId : null,
            url: vulnId ? `https://nvd.nist.gov/vuln/detail/${vulnId}` : null,
            effects: []
          });
        });
      });
    }

    return {
      totalVulnerabilities: vulnerabilities.length,
      critical: severityCounts.critical,
      high: severityCounts.high,
      moderate: severityCounts.moderate,
      low: severityCounts.low,
      info: severityCounts.info,
      vulnerabilities,
      timestamp: new Date().toISOString(),
      packageManager: 'pip'
    };
  }

  normalizeBundler(bundlerAudit) {
    const vulnerabilities = [];
    const severityCounts = {
      critical: 0,
      high: 0,
      moderate: 0,
      low: 0,
      info: 0
    };

    // bundler-audit format: { results: [...] }
    if (bundlerAudit.results) {
      bundlerAudit.results.forEach(result => {
        // Map criticality to severity
        let severity = 'moderate';
        if (result.criticality) {
          const crit = result.criticality.toLowerCase();
          if (crit === 'critical') severity = 'critical';
          else if (crit === 'high') severity = 'high';
          else if (crit === 'medium') severity = 'moderate';
          else if (crit === 'low') severity = 'low';
        }

        severityCounts[severity]++;

        vulnerabilities.push({
          package: result.gem,
          severity: severity,
          title: result.title || 'Vulnerability found',
          description: result.description || '',
          currentVersion: result.version,
          fixedVersion: result.patched_versions && result.patched_versions.length > 0 ? result.patched_versions[0] : 'none',
          isDirect: true,
          cve: result.cve,
          url: result.url,
          effects: []
        });
      });
    }

    return {
      totalVulnerabilities: vulnerabilities.length,
      critical: severityCounts.critical,
      high: severityCounts.high,
      moderate: severityCounts.moderate,
      low: severityCounts.low,
      info: severityCounts.info,
      vulnerabilities,
      timestamp: new Date().toISOString(),
      packageManager: 'bundler'
    };
  }
}

module.exports = Normalizer;
