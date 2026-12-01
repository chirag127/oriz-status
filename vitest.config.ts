/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config'

// Keep test discovery scoped to this package while enabling Astro component rendering.
export default getViteConfig({
  test: {
    root: import.meta.dirname,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
