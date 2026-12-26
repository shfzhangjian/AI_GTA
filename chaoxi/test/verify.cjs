const { execFileSync } = require('node:child_process');
for (const script of [
  'archive',
  'issued',
  'projectiles',
  'arms',
  'charge',
  'simulation',
  'network',
  'qa',
  'field',
  'deployment',
  'timeline',
  'coop',
]) {
  console.log('Testing', script);
  execFileSync(process.execPath, ['test/' + script + '.cjs'], {
    windowsHide: true,
    stdio: 'inherit',
  });
}
console.log('All suites passed.');
