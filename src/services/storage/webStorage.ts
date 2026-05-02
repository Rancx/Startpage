import { StorageService } from './interface';

const PREFIX = 'startpage:';

export class WebStorage implements StorageService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
    catch (e) { console.warn('Storage set failed:', e); }
  }

  async remove(key: string): Promise<void> {
    localStorage.removeItem(PREFIX + key);
  }

  async getAll(): Promise<Record<string, unknown>> {
    const result: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) {
        try { result[key.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(key)!); }
        catch { /* skip */ }
      }
    }
    return result;
  }

  async exportJSON(): Promise<string> {
    return JSON.stringify(await this.getAll(), null, 2);
  }

  async importJSON(json: string): Promise<boolean> {
    try {
      const data = JSON.parse(json);
      for (const [key, value] of Object.entries(data)) {
        await this.set(key, value);
      }
      return true;
    } catch { return false; }
  }
}
