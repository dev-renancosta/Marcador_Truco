import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'crypto';
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Lists every published file in dist/sw.js, so the app (voices and art included)
 * works offline after the first visit. The cache name changes whenever any published file changes.
 */
function precacheBuildAssets(): Plugin {
  return {
    name: 'precache-build-assets',
    apply: 'build',
    writeBundle(options) {
      const outDir = options.dir!;
      const swPath = path.join(outDir, 'sw.js');
      const hash = createHash('sha256');
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
        .sort();
      for (const file of files) hash.update(readFileSync(file));
      const assets = files
        .map((file) => path.relative(outDir, file).split(path.sep).join('/'))
        // og.jpg and telas/ are only read by link previews and the install dialog; latin-ext is fetched on demand
        .filter((file) => !/^(sw\.js|og\.jpg|\.nojekyll)$|^telas\/|latin-ext|vietnamese/.test(file));

      const source = readFileSync(swPath, 'utf8');
      const output = source
        .replace('__BUILD_ID__', hash.digest('hex').slice(0, 10))
        .replace('/* __BUILD_ASSETS__ */', assets.map((file) => JSON.stringify(file)).join(', '));
      if (output.includes('__BUILD_')) this.error('sw.js: placeholders de build não foram substituídos');
      writeFileSync(swPath, output);
    },
  };
}

export default defineConfig({
  base: '/Marcador_Truco/',
  plugins: [react(), tailwindcss(), precacheBuildAssets()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
