// Installs any dependency listed in package.json that is not in node_modules yet
import { existsSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
if (Object.keys(dependencies).some(name => !existsSync(`node_modules/${name}/package.json`))) {
  execSync('npm install', { stdio: 'inherit' });
}
