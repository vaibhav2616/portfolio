import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { extname, join, resolve } from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const MEDIA_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);

function copyMediaDir(srcDir: string, destDir: string, recursive = true) {
  if (!existsSync(srcDir)) return;
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir)) {
    const src = join(srcDir, entry);
    const dest = join(destDir, entry);
    const st = statSync(src);
    if (st.isDirectory()) {
      if (recursive) copyMediaDir(src, dest, true);
    } else if (MEDIA_EXTS.has(extname(entry).toLowerCase())) {
      copyFileSync(src, dest);
    }
  }
}

function copyStaticMedia(): Plugin {
  return {
    name: 'copy-static-media',
    closeBundle() {
      const root = __dirname;
      const out = resolve(root, 'dist');
      for (const dir of ['assets', 'img', 'about/covers', 'ai-sre/img', 'insurance-prediction/img', 'pizza-api/img']) {
        copyMediaDir(resolve(root, dir), resolve(out, dir), true);
      }
      copyMediaDir(resolve(root, 'payment-engine'), resolve(out, 'payment-engine'), false);
      mkdirSync(out, { recursive: true });
      for (const file of ['favicon.svg', 'favicon-32x32.png', 'apple-touch-icon.png', 'favicon.ico']) {
        const src = resolve(root, file);
        if (existsSync(src)) copyFileSync(src, resolve(out, file));
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), copyStaticMedia()],
  server: {
    port: 5173,
    host: true,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        aiSre: resolve(__dirname, 'ai-sre/index.html'),
        paymentEngine: resolve(__dirname, 'payment-engine/index.html'),
        pizzaApi: resolve(__dirname, 'pizza-api/index.html'),
        insurancePrediction: resolve(__dirname, 'insurance-prediction/index.html'),
      },
    },
  },
});
