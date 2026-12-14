import { defineConfig, envField } from 'astro/config';
import netlify from '@astrojs/netlify';

export default defineConfig({
  adapter: netlify(),
  site: process.env.SITE_URL || process.env.URL,
  devToolbar: { enabled: false },
  env: {
    schema: {
      GHL_WEBHOOK_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },
});