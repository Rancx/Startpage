import { StorageService } from './interface';

export class ExtensionStorage implements StorageService {
  private storage = chrome.storage.local;

  async get<T>(key: string): Promise<T | null> {
    try {
      const result = await this.storage.get(key);
      return (result[key] as T) ?? null;
    } catch { return null; }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try { await this.storage.set({ [key]: value }); }
    catch (e) { console.warn('Extension storage set failed:', e); }
  }

  async remove(key: string): Promise<void> {
    await this.storage.remove(key);
  }

  async getAll(): Promise<Record<string, unknown>> {
    try { return await this.storage.get(null); }
    catch { return {}; }
  }

  async exportJSON(): Promise<string> {
    return JSON.stringify(await this.getAll(), null, 2);
  }

  async importJSON(json: string): Promise<boolean> {
    try {
      const data = JSON.parse(json);
      await this.storage.clear();
      await this.storage.set(data);
      return true;
    } catch { return false; }
  }
}
