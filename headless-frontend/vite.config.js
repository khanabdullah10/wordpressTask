import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// If you deploy the app under /react on InfinityFree, set base to '/react/' for builds
const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  plugins: [react()],
  base: isProd ? '/react/' : '/',
  server: {
    proxy: {
      '/graphql': {
        // Target must be the origin (host), NOT including /graphql.
        // InfinityFree free plan is HTTP only.
        target: 'http://task-wp.infinityfreeapp.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
