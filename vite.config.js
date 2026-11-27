import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `npm run dev` runs the website only (the /api functions are not available).
// `npm run dev:full` (vercel dev) runs the website AND the /api functions together.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
});
