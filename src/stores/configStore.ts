import { create } from 'zustand';
import { FullConfig, createDefaultConfig } from '../types/config';
import { getStorage } from '../services/storage';

const STORAGE_KEY = 'app-config';

interface ConfigState {
  config: FullConfig;
  loaded: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  updateConfig: (patch: Partial<FullConfig>) => void;
  resetToDefault: () => void;
  importConfig: (json: string) => Promise<boolean>;
  exportConfig: () => Promise<string>;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: createDefaultConfig(),
  loaded: false,

  load: async () => {
    const storage = getStorage();
    const saved = await storage.get<FullConfig>(STORAGE_KEY);
    if (saved) {
      set({ config: { ...createDefaultConfig(), ...saved }, loaded: true });
    } else {
      set({ loaded: true });
    }
  },

  save: async () => {
    await getStorage().set(STORAGE_KEY, get().config);
  },

  updateConfig: (patch) => {
    set((state) => ({ config: { ...state.config, ...patch } }));
  },

  resetToDefault: () => {
    set({ config: createDefaultConfig() });
  },

  importConfig: async (json) => {
    try {
      const data = JSON.parse(json);
      if (!data.version) return false;
      set({ config: { ...createDefaultConfig(), ...data } });
      await get().save();
      return true;
    } catch { return false; }
  },

  exportConfig: async () => {
    return JSON.stringify(
      { ...get().config, exportedAt: new Date().toISOString() },
      null, 2
    );
  },
}));
