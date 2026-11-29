export type Platform = 'windows' | 'macos' | 'linux' | 'other';
export type Desktop = Exclude<Platform, 'other'>;

export const RELEASES_URL = 'https://github.com/baras-app/baras/releases/latest';
export const API_URL = 'https://api.github.com/repos/baras-app/baras/releases/latest';

export const PLATFORM_LABEL: Record<Platform, string> = {
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  other: '',
};

const ASSET_PATTERN: Record<Desktop, RegExp> = {
  windows: /_x64-setup\.exe$/,
  macos: /_aarch64\.dmg$/,
  linux: /_amd64\.AppImage$/,
};

/** Phones, tablets and ChromeOS can't run BARAS, so they get 'other'. */
export function detectPlatform(ua: string): Platform {
  if (/Android|iPhone|iPad|iPod|CrOS/i.test(ua)) return 'other';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
  if (/Linux|X11/i.test(ua)) return 'linux';
  return 'other';
}

export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

export function findAsset(assets: ReleaseAsset[], platform: Desktop): string | undefined {
  return assets.find((a) => ASSET_PATTERN[platform].test(a.name))?.browser_download_url;
}
