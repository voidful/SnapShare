import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const base = (process.env.PUBLIC_URL || '/SnapShare/').replace(/\/+$/, '') + '/';
const outDir = process.env.BUILD_PATH || 'build';

export default defineConfig({
    base,
    plugins: [react()],
    server: {
        host: '127.0.0.1',
        port: Number(process.env.PORT || 3000),
        strictPort: true,
    },
    build: {
        outDir,
        // Clean only the generated build folder. Preserve custom destinations.
        emptyOutDir: resolve(outDir) === resolve('build'),
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/setupTests.js'],
        globals: true,
        include: ['src/**/*.test.{js,jsx}'],
    },
});
