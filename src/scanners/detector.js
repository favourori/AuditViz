const fs = require('fs');
const path = require('path');
const NpmScanner = require('./npm');
const YarnScanner = require('./yarn');
const PnpmScanner = require('./pnpm');
const PipScanner = require('./pip');
const BundlerScanner = require('./bundler');

class PackageManagerDetector {
  static detect(projectPath) {
    const detections = [];

    // Check for JavaScript package managers
    if (PnpmScanner.isPnpmProject(projectPath)) {
      detections.push({ type: 'pnpm', scanner: PnpmScanner, priority: 3 });
    }
    if (YarnScanner.isYarnProject(projectPath)) {
      detections.push({ type: 'yarn', scanner: YarnScanner, priority: 2 });
    }
    if (NpmScanner.isNpmProject(projectPath)) {
      detections.push({ type: 'npm', scanner: NpmScanner, priority: 1 });
    }

    // Check for Python
    if (PipScanner.isPythonProject(projectPath)) {
      detections.push({ type: 'pip', scanner: PipScanner, priority: 4 });
    }

    // Check for Ruby
    if (BundlerScanner.isRubyProject(projectPath)) {
      detections.push({ type: 'bundler', scanner: BundlerScanner, priority: 5 });
    }

    if (detections.length === 0) {
      throw new Error('No supported package manager detected. Looking for: package-lock.json, yarn.lock, pnpm-lock.yaml, requirements.txt, Pipfile, Gemfile');
    }

    // Return highest priority (most specific lock file)
    detections.sort((a, b) => b.priority - a.priority);
    return detections[0];
  }

  static getScanner(projectPath) {
    const detection = this.detect(projectPath);
    return {
      scanner: new detection.scanner(projectPath),
      type: detection.type
    };
  }

  static getSupportedManagers() {
    return [
      { name: 'npm', lockFile: 'package-lock.json', installCmd: 'npm install' },
      { name: 'yarn', lockFile: 'yarn.lock', installCmd: 'yarn install' },
      { name: 'pnpm', lockFile: 'pnpm-lock.yaml', installCmd: 'pnpm install' },
      { name: 'pip', lockFile: 'requirements.txt, Pipfile, poetry.lock', installCmd: 'pip install -r requirements.txt' },
      { name: 'bundler', lockFile: 'Gemfile.lock', installCmd: 'bundle install' }
    ];
  }
}

module.exports = PackageManagerDetector;
