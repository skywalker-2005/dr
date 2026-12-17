import { dirname, basename } from 'node:path';
import { cpSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/dr/' : '/',
  // В public также лежат приватные экспорты. Публикуем только media.
  publicDir: false,
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/ChatExport_*/**'] } },
  plugins: [react(), {
    name: 'local-recap-media',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url.startsWith('/media/')) req.url = '/public' + req.url;
        next();
      });
    },
  }, {
    name: 'copy-recap-media',
    apply: 'build',
    writeBundle({ dir }) {
      cpSync('public/media', dir + '/media', {
        recursive: true,
        // MP4 из video уже включены Vite через import.meta.glob.
        filter: path => basename(dirname(path)) !== 'video' || !/\.(mp4|MP4)$/.test(path),
      });
    },
  }],
}));
