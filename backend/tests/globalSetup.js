import { execSync } from 'node:child_process';

export default function setup() {
  execSync('node src/db/migrate.js --fresh', {
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'test' },
  });
}