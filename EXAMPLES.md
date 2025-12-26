# AuditViz Examples

## Basic Usage

### Auto-detect and scan
The tool automatically detects which package manager you're using:
```bash
# Works with npm, yarn, pnpm, pip, or bundler
auditviz scan
```

### Scan specific project types

**JavaScript/Node.js (npm, yarn, pnpm):**
```bash
auditviz scan --path /path/to/nodejs/project
```

**Python (pip):**
```bash
auditviz scan --path /path/to/python/project
# Looks for: requirements.txt, Pipfile, Pipfile.lock, poetry.lock
```

**Ruby (bundler):**
```bash
auditviz scan --path /path/to/ruby/project
# Looks for: Gemfile, Gemfile.lock
```

### Scan specific path
```bash
auditviz scan --path /path/to/project
```

## Filtering

### Show only critical and high severity
```bash
auditviz scan --severity high
```

### Production dependencies only
```bash
auditviz scan --prod-only
```

## Output Formats

### JSON output for CI/CD
```bash
auditviz scan --json > vulnerabilities.json
```

### Save to history for tracking over time
```bash
auditviz scan --save
```

## History Tracking

### View recent scans
```bash
auditviz history
```

### View last 10 scans
```bash
auditviz history --last 10
```

## CI/CD Integration

### GitHub Actions
```yaml
name: Security Audit
on: [push, pull_request]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx auditviz scan --severity high
```

### GitLab CI
```yaml
security:audit:
  script:
    - npm ci
    - npx auditviz scan --severity high --json > vulnerabilities.json
  artifacts:
    reports:
      vulnerabilities: vulnerabilities.json
```

## Example Output

### Dashboard View
```
   ╭──────────────────────────────────────────────────────────────╮
   │                                                              │
   │   🔴 Critical vulnerabilities found!                         │
   │                                                              │
   │   Total Vulnerabilities: 9                                   │
   │                                                              │
   │   Critical     1  ████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   │
   │   High         5  ████████████████████████████████████████   │
   │   Moderate     0  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   │
   │   Low          3  ████████████████████████░░░░░░░░░░░░░░░░   │
   │   Info         0  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   │
   │                                                              │
   ╰──────────────────────────────────────────────────────────────╯

📊 Quick Stats:
   Direct dependencies affected: 3
   Auto-fixable: 9
```

### Detailed Table
```
CRITICAL (1)
┌─────────────┬─────────┬──────┬────────────────────────────────┐
│ Package     │ Current │ Fix  │ Title                          │
├─────────────┼─────────┼──────┼────────────────────────────────┤
│ lodash      │ <=4.17  │ ✓Yes │ Prototype Pollution in lodash  │
│             │         │      │ CVE: CVE-2021-23337            │
│             │         │      │ https://github.com/advisories  │
└─────────────┴─────────┴──────┴────────────────────────────────┘
```

### Fix Suggestions
```
💡 Fix Suggestions:

1. npm audit fix
   Automatically fix all vulnerabilities

2. npm audit fix --force
   Fix all (including breaking changes)
   ⚠️  This may introduce breaking changes!
```
