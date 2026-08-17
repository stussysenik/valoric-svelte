import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  resolve: {
    alias: {
      $lib: resolve(__dirname, 'src/lib'),
      $components: resolve(__dirname, 'src/lib/components'),
      $core: resolve(__dirname, 'src/lib/core'),
      $stores: resolve(__dirname, 'src/lib/stores'),
      $templates: resolve(__dirname, 'src/lib/templates'),
      $geometry: resolve(__dirname, 'src/lib/geometry'),
      $three: resolve(__dirname, 'src/lib/three'),
      $mcp: resolve(__dirname, 'src/lib/mcp'),
      $pages: resolve(__dirname, 'src/lib/pages')
    }
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts']
  }
})
