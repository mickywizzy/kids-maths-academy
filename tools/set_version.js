// Sets the app version everywhere it appears, then rebuilds the offline file list.
// Usage: node tools/set_version.js 2.2.1     (then add a section to CHANGELOG.md)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const v = process.argv[2], root = path.join(__dirname, '..');
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Give a version like 2.2.1'); process.exit(1); }
fs.writeFileSync(path.join(root, 'VERSION'), v + '\n');
const vf = path.join(root, 'js/version.js');
fs.writeFileSync(vf, fs.readFileSync(vf, 'utf8').replace(/APP_VERSION = '[^']*'/, `APP_VERSION = '${v}'`));
execFileSync('node', [path.join(__dirname, 'build_sw.js')], { stdio: 'inherit' });
if (!fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').includes(`## ${v}`)) console.log(`Remember to add a "## ${v}" section to CHANGELOG.md`);
console.log('Version set to', v);
