import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import UnoCSS from '@unocss/vite'

export default defineConfig({
  plugins: [svelte(), UnoCSS()],
  resolve: {
    alias: {
      $lib: '/src/lib',
      $components: '/src/lib/components',
      $core: '/src/lib/core',
      $stores: '/src/lib/stores',
      $templates: '/src/lib/templates',
      $geometry: '/src/lib/geometry',
      $three: '/src/lib/three',
      $mcp: '/src/lib/mcp',
      $pages: '/src/lib/pages'
    }
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts']
  }
})
