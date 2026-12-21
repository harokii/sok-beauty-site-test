import { execSync } from 'node:child_process';

for (const lang of ['en', 'ru']) {
  execSync('node node_modules/astro/bin/astro.mjs build', { stdio: 'inherit', env: { ...process.env, SITE_LANG: lang, ASTRO_TELEMETRY_DISABLED: '1' } });
}
