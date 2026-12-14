import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  adapter: vercel(),
  site: process.env.SITE_URL,
  devToolbar: { enabled: false },
});
