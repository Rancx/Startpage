// Boot sequence: match body bg to last config → async load → render React.
// MV3 CSP blocks inline <script>, so all logic lives here.

const FAST_BOOT_KEY = 'startpage:fastboot';

function readFastBootBg(): string {
  try {
    const raw = localStorage.getItem(FAST_BOOT_KEY);
    if (raw) {
      const bg = JSON.parse(raw).background;
      if (bg?.color) return bg.color;
    }
  } catch { /* ignore */ }
  return '#1a1a2e';
}

export function getBootBg(): string {
  return readFastBootBg();
}
