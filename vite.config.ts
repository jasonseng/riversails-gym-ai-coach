import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Emits `precache-manifest.json` during production builds listing every entry JS, CSS,
 * chunk, HTML, manifest, and icon so the Service Worker precaches the entire app shell
 * on the very first online visit (fixing cold-cache offline launch).
 */
function precacheManifestPlugin(): Plugin {
  return {
    name: 'riversails-precache-manifest',
    apply: 'build',
    generateBundle(_options, bundle) {
      const assets = new Set<string>([
        './',
        './index.html',
        './manifest.json',
        './icon.svg',
        './icons/icon-192.png',
        './icons/icon-512.png',
      ]);
      for (const fileName of Object.keys(bundle)) {
        if (fileName.endsWith('.js') || fileName.endsWith('.css') || fileName.endsWith('.html')) {
          assets.add(`./${fileName}`);
        }
      }
      this.emitFile({
        type: 'asset',
        fileName: 'precache-manifest.json',
        source: JSON.stringify(
          {
            version: `rs-${Date.now().toString(36)}`,
            assets: Array.from(assets),
          },
          null,
          2
        ),
      });
    },
  };
}

// Relative base './' works seamlessly on both local dev/preview and any GitHub Pages repository subpath
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react(), tailwindcss(), precacheManifestPlugin()],
    server: {
      host: true,
      port: 5173,
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
