import { describe, it, expect } from 'vitest';
import { detectPlatform, findAsset } from '../src/components/download';

const UA = {
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0',
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  chromeos: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
};

describe('detectPlatform', () => {
  it.each([
    ['windows', UA.windows, 'windows'],
    ['mac', UA.mac, 'macos'],
    ['linux', UA.linux, 'linux'],
    ['android', UA.android, 'other'],
    ['iphone', UA.iphone, 'other'],
    ['ipad', UA.ipad, 'other'],
    ['chromeos', UA.chromeos, 'other'],
  ])('%s', (_, ua, expected) => {
    expect(detectPlatform(ua)).toBe(expected);
  });
});

describe('detectPlatform hardware hints', () => {
  it('iPadOS desktop-mode UA with touch is other', () => {
    expect(detectPlatform(UA.mac, { maxTouchPoints: 5 })).toBe('other');
  });
  it('real Mac with no touch stays macos', () => {
    expect(detectPlatform(UA.mac, { maxTouchPoints: 0 })).toBe('macos');
  });
  it('Intel Mac reported by Client Hints is other', () => {
    expect(detectPlatform(UA.mac, { architecture: 'x86' })).toBe('other');
  });
  it('Apple Silicon reported by Client Hints stays macos', () => {
    expect(detectPlatform(UA.mac, { architecture: 'arm' })).toBe('macos');
  });
});

describe('findAsset', () => {
  const asset = (name: string) => ({ name, browser_download_url: `https://dl/${name}` });
  const assets = [
    asset('BARAS_2026.11.28_x64-setup.exe'),
    asset('BARAS_2026.11.28_aarch64.dmg'),
    asset('BARAS_2026.11.28_amd64.AppImage'),
    asset('latest.json'),
  ];

  it('matches each platform', () => {
    expect(findAsset(assets, 'windows')).toBe('https://dl/BARAS_2026.11.28_x64-setup.exe');
    expect(findAsset(assets, 'macos')).toBe('https://dl/BARAS_2026.11.28_aarch64.dmg');
    expect(findAsset(assets, 'linux')).toBe('https://dl/BARAS_2026.11.28_amd64.AppImage');
  });

  it('returns undefined when nothing matches', () => {
    expect(findAsset([], 'windows')).toBeUndefined();
  });
});
