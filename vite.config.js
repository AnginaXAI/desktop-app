import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Desktop dev server runs on 5173, mobile on 5174 so both can run side by side.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
