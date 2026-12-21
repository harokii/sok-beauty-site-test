import { defineConfig } from 'astro/config';
import { LANG, URLS } from './src/config/site';

export default defineConfig({
  output: 'static',
  site: URLS[LANG],
  outDir: `./dist/${LANG}`,
  devToolbar: { enabled: false },
});
