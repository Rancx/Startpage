export type Runtime = 'web' | 'extension';

export function getRuntime(): Runtime {
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    return 'extension';
  }
  return 'web';
}
