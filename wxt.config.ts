import { defineConfig } from 'wxt';
import { HOST_ORIGINS } from './src/lib/permissions';

// https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: '.',
  manifest: ({ browser }) => ({
    name: 'RepoLines - Lines of Code for GitHub',
    short_name: 'RepoLines',
    description:
      'Shows lines of code per language in the GitHub repository sidebar. Works with public and private repositories.',
    permissions: ['storage'],
    host_permissions: HOST_ORIGINS,
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          // Permanent add-on ID, required by addons.mozilla.org (AMO). Never change it after the first upload.
          id: '{422a6c6d-30df-4dbe-b70e-c0d733eaa8e9}',
          // data_collection_permissions needs Firefox 140+ (140 is the current ESR).
          strict_min_version: '140.0',
          // AMO requires new add-ons to declare data collection. The token and the
          // results stay on the device; nothing is sent to the developer.
          data_collection_permissions: { required: ['none'] },
        },
        // Firefox for Android supports data_collection_permissions from 142.
        gecko_android: { strict_min_version: '142.0' },
      },
    }),
  }),
});
