# 🔍 AuditViz

A dependency vulnerability scanner with visual intelligence for **npm, yarn, pnpm, pip, and bundler**. Automatically detects your package manager and presents vulnerabilities in a way that's actually useful.

## Supported Package Managers

- ✅ **npm** (package-lock.json)
- ✅ **yarn** (yarn.lock)
- ✅ **pnpm** (pnpm-lock.yaml)
- ✅ **pip** (requirements.txt, Pipfile, poetry.lock) - requires `pip-audit`
- ✅ **bundler** (Gemfile.lock) - requires `bundler-audit`

## Features

- ✨ **Auto-detection** - automatically detects which package manager you're using
- 🎨 **Beautiful dashboard** with severity bar charts
- 📊 **Detailed tables** with CVE links
- 🎯 **Smart filtering** by severity level
- 📈 **Scan history** to track improvements over time
- 💡 **Automatic fix command suggestions**
- 🚀 **CI/CD ready** with proper exit codes
- 🎨 **Clean terminal output** using charts and colors

## Installation

```bash
npm install -g .
```

Or run directly:
```bash
npm start -- scan
```

### Additional Requirements

**For Python projects (pip):**
```bash
pip install pip-audit
```

**For Ruby projects (bundler):**
```bash
gem install bundler-audit
```

The tool will automatically detect which package manager you're using!

## Usage

### Scan for vulnerabilities

```bash
# Scan current directory
auditviz scan

# Scan specific project
auditviz scan --path /path/to/project

# Only show high/critical
auditviz scan --severity high

# Production dependencies only
auditviz scan --prod-only

# Save to history
auditviz scan --save

# JSON output
auditviz scan --json
```

### View scan history

```bash
# Show last 5 scans
auditviz history

# Show last 10 scans
auditviz history --last 10
```

## Output

The tool provides:
1. **Dashboard** - Visual overview with severity bar charts
2. **Detailed table** - Package-level vulnerability details with CVE links
3. **Quick stats** - Direct dependencies affected, auto-fixable count

## Exit Codes

- `0` - No critical/high vulnerabilities
- `1` - Critical or high vulnerabilities found

Perfect for CI/CD pipelines!

## Roadmap

- [x] npm support
- [x] yarn support
- [x] pnpm support
- [x] pip support
- [x] bundler (Ruby) support
- [x] Auto-detection of package manager
- [ ] Dependency tree visualization
- [ ] Auto-fix command generation
- [ ] HTML/Markdown export
- [ ] Webhook notifications
- [ ] Ignore list with CVE expiry dates

## License

MIT
