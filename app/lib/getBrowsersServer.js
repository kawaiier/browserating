import { promises as fs } from 'fs';
import path from 'path';
import { cache } from 'react';
import bundledBrowsers from '../../public/data/browsers.json' with { type: 'json' };
import bundledAndroid from '../../public/data/android.json' with { type: 'json' };
import bundledMacosIntel from '../../public/data/macos-intel.json' with { type: 'json' };
import bundledMacosArm from '../../public/data/macos-arm.json' with { type: 'json' };
import bundledWindows from '../../public/data/windows.json' with { type: 'json' };
import bundledIpad from '../../public/data/ipad.json' with { type: 'json' };

import { mergeBrowserData } from './mergeBrowserData';

const bundledData = {
  'browsers.json': bundledBrowsers,
  'android.json': bundledAndroid,
  'macos-intel.json': bundledMacosIntel,
  'macos-arm.json': bundledMacosArm,
  'windows.json': bundledWindows,
  'ipad.json': bundledIpad,
};

// cache() dedupes reads within one server request (metadata + page + helpers).
// Data ships with each deployment, so there is no cross-request cache to invalidate.
export const getBrowsersServer = cache(async function getBrowsersServer() {
  // BENCHMARK_DATA_DIR lets the failure smoke test point one server at a breakable copy.
  const dataDir = process.env.BENCHMARK_DATA_DIR;

  const readFile = async (filename) => {
    const data = dataDir
      ? JSON.parse(await fs.readFile(path.join(dataDir, filename), 'utf8'))
      : bundledData[filename];
    const isCatalog = filename === 'browsers.json';
    if (
      !Array.isArray(data) ||
      data.length === 0 ||
      data.some(
        (entry) =>
          !entry ||
          typeof entry.name !== 'string' ||
          !entry.name.trim() ||
          (!isCatalog &&
            (typeof entry.engine !== 'string' ||
              !Array.isArray(entry.versions) ||
              entry.versions.some(
                (version) => !version || typeof version !== 'object' || Array.isArray(version)
              )))
      )
    ) {
      throw new Error(`Malformed benchmark dataset: ${filename}`);
    }
    return data;
  };

  const [browsers, androidData, macosIntelData, macosArmData, windowsData, ipadData] =
    await Promise.all([
      readFile('browsers.json'),
      readFile('android.json'),
      readFile('macos-intel.json'),
      readFile('macos-arm.json'),
      readFile('windows.json'),
      readFile('ipad.json'),
    ]);

  return mergeBrowserData(browsers, {
    android: androidData,
    'macos-intel': macosIntelData,
    'macos-arm': macosArmData,
    windows: windowsData,
    ipad: ipadData,
  });
});
