import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { devvit } from '@devvit/start/vite';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pkg = require('./package.json') as { version: string };

export default defineConfig({
  base: './',
  plugins: [react(), tailwind(), devvit()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
});
