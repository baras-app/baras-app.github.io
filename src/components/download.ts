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

export interface PlatformHints {
  /** navigator.maxTouchPoints: iPads in desktop mode report a Mac UA but have touch */
  maxTouchPoints?: number;
  /** CPU architecture from User-Agent Client Hints (Chromium only), e.g. 'x86' or 'arm' */
  architecture?: string;
}

/** Phones, tablets, ChromeOS and Intel Macs can't run any build we ship, so they get 'other'. */
export function detectPlatform(ua: string, hints: PlatformHints = {}): Platform {
  if (/Android|iPhone|iPad|iPod|CrOS/i.test(ua)) return 'other';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) {
    if ((hints.maxTouchPoints ?? 0) > 1) return 'other';
    if (hints.architecture === 'x86') return 'other';
    return 'macos';
  }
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

/** Platform for the current browser, using Client Hints for CPU architecture where available. */
export async function detectBrowserPlatform(): Promise<Platform> {
  const hints: PlatformHints = { maxTouchPoints: navigator.maxTouchPoints };
  const uaData = (navigator as Navigator & {
    userAgentData?: { getHighEntropyValues(keys: string[]): Promise<{ architecture?: string }> };
  }).userAgentData;
  if (uaData && /Mac/i.test(navigator.userAgent)) {
    try {
      hints.architecture = (await uaData.getHighEntropyValues(['architecture'])).architecture;
    } catch {
      /* unknown: assume Apple Silicon */
    }
  }
  return detectPlatform(navigator.userAgent, hints);
}
