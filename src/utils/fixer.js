const chalk = require('chalk');

class Fixer {
  static generateFixCommands(results) {
    const { vulnerabilities } = results;
    
    // Separate fixable from non-fixable
    const fixable = vulnerabilities.filter(v => v.fixedVersion !== 'none');
    const unfixable = vulnerabilities.filter(v => v.fixedVersion === 'none');
    
    if (fixable.length === 0) {
      return {
        hasAutoFix: false,
        commands: [],
        message: 'No auto-fixable vulnerabilities found.'
      };
    }
    
    // Generate commands
    const commands = [];
    
    // Check if all can be auto-fixed
    const allCanAutoFix = fixable.every(v => v.fixedVersion === 'available');
    
    if (allCanAutoFix) {
      commands.push({
        command: 'npm audit fix',
        description: 'Automatically fix all vulnerabilities',
        safe: true
      });
      
      if (unfixable.length > 0) {
        commands.push({
          command: 'npm audit fix --force',
          description: 'Fix all (including breaking changes)',
          safe: false,
          warning: 'This may introduce breaking changes!'
        });
      }
    }
    
    return {
      hasAutoFix: true,
      fixableCount: fixable.length,
      unfixableCount: unfixable.length,
      commands,
      unfixablePackages: unfixable.map(v => v.package)
    };
  }
  
  static printFixSuggestions(results) {
    const fix = this.generateFixCommands(results);
    
    if (!fix.hasAutoFix) {
      console.log(chalk.yellow('\n⚠️  No automatic fixes available.'));
      console.log(chalk.gray('You may need to manually update dependencies.\n'));
      return;
    }
    
    console.log(chalk.bold('\n💡 Fix Suggestions:\n'));
    
    fix.commands.forEach((cmd, index) => {
      console.log(chalk.cyan(`${index + 1}. ${cmd.command}`));
      console.log(chalk.gray(`   ${cmd.description}`));
      if (cmd.warning) {
        console.log(chalk.yellow(`   ⚠️  ${cmd.warning}`));
      }
      console.log();
    });
    
    if (fix.unfixableCount > 0) {
      console.log(chalk.yellow(`⚠️  ${fix.unfixableCount} vulnerabilities cannot be auto-fixed:`));
      fix.unfixablePackages.forEach(pkg => {
        console.log(chalk.gray(`   - ${pkg}`));
      });
      console.log();
    }
  }
}

module.exports = Fixer;
