import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { VITE_API_BASE_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  const target = new URL(VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8080');
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: target.origin,
          changeOrigin: true,
          configure(proxy) {
            proxy.on('proxyReq', (proxyRequest, request) => {
              if (request.headers.origin === `http://${request.headers.host}`) {
                proxyRequest.setHeader('Origin', target.origin);
              }
            });
          },
        },
      },
    },
  };
});
