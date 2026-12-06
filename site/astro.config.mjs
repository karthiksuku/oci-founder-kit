import { defineConfig, passthroughImageService } from 'astro/config';

// Override these public build settings for a custom domain or preview host.
export default defineConfig({
  site: process.env.SITE_URL || 'https://karthiksuku.github.io',
  base: process.env.SITE_BASE || '/oci-founder-kit/',
  output: 'static',
  // Keep Oracle's published screenshot pixels intact in Markdown guides.
  image: { service: passthroughImageService() },
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
