import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths, so the same build works at the site root and inside the Claude preview.
export default defineConfig({ plugins: [react()], base: './' });
