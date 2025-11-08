import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // The runtime environment (e.g., Vercel) will provide these environment variables.
        'process.env.API_KEY': JSON.stringify(process.env.API_KEY || ''),
        'process.env.GEMINI_API_KEY': JSON.stringify(process.env.API_KEY || ''),
      },
      resolve: {
        alias: {
          '@': path.resolve('.'),
        }
      }
    };
});