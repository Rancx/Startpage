import { StorageService } from './interface';
import { WebStorage } from './webStorage';
import { ExtensionStorage } from './extensionStorage';
import { getRuntime } from '../../adapters/runtime';

let instance: StorageService | null = null;

export function getStorage(): StorageService {
  if (!instance) {
    instance = getRuntime() === 'extension' ? new ExtensionStorage() : new WebStorage();
  }
  return instance;
}

export type { StorageService } from './interface';
