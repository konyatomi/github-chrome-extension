import { defineConfig } from 'wxt';

// https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: '.',
  manifest: {
    name: 'GitHub Extension',
    description: 'Shows lines of code per language in the GitHub repository sidebar',
    permissions: ['storage'],
    host_permissions: [
      'https://github.com/*',
      // REST API (repo info, commit SHA, tarball) and the tarball download host
      'https://api.github.com/*',
      'https://codeload.github.com/*',
    ],
  },
});
