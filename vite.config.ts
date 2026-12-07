import { readdirSync, statSync } from 'node:fs';
import { defineConfig } from 'vite';
import vinext from 'vinext';
import { cloudflare } from '@cloudflare/vite-plugin';

const dataDir = new URL('./public/data/', import.meta.url);
const dataFiles = [
  'android.json',
  'browsers.json',
  'ipad.json',
  'macos-arm.json',
  'macos-intel.json',
  'windows.json',
];
const latestDataMtime = Math.max(
  ...readdirSync(dataDir)
    .filter((file) => dataFiles.includes(file))
    .map((file) => statSync(new URL(file, dataDir)).mtimeMs)
);
const dataDate = new Date(latestDataMtime).toISOString().split('T')[0];

export default defineConfig({
  define: { 'process.env.BROWSERATING_DATA_DATE': JSON.stringify(dataDate) },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: 'rsc',
        childEnvironments: ['ssr'],
      },
    }),
  ],
});
