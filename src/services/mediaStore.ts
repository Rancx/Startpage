// Large media storage kept OUTSIDE the reactive Zustand store
// to avoid expensive shallow comparisons on multi-MB base64 strings.
// Uses IndexedDB for persistence (no size limit).
const imageStore: { current: string } = { current: '' };
const videoStore: { current: string } = { current: '' };

const DB_NAME = 'startpage-media';
const DB_VERSION = 1;
const STORE_NAME = 'media';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function persistOne(key: string, value: string) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    if (value) {
      store.put(value, key);
    } else {
      store.delete(key);
    }
    db.close();
  } catch { /* IndexedDB unavailable */ }
}

async function restoreOne(key: string): Promise<string> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    return new Promise((resolve) => {
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => resolve('');
      tx.oncomplete = () => db.close();
    });
  } catch {
    return '';
  }
}

export const mediaStore = {
  setImage(base64: string) {
    imageStore.current = base64;
    persistOne('image', base64);
  },
  getImage(): string { return imageStore.current; },
  setVideo(base64: string) {
    videoStore.current = base64;
    persistOne('video', base64);
  },
  getVideo(): string { return videoStore.current; },

  exportMedia(): { image?: string; video?: string } {
    const result: { image?: string; video?: string } = {};
    if (imageStore.current) result.image = imageStore.current;
    if (videoStore.current) result.video = videoStore.current;
    return result;
  },

  importMedia(data: { image?: string; video?: string }) {
    if (data.image) { imageStore.current = data.image; persistOne('image', data.image); }
    if (data.video) { videoStore.current = data.video; persistOne('video', data.video); }
  },

  clear() {
    imageStore.current = '';
    videoStore.current = '';
    persistOne('image', '');
    persistOne('video', '');
  },
};

function mimeFromDataUrl(dataUrl: string): string {
  const m = /^data:([^;]+)/.exec(dataUrl);
  return m ? m[1] : 'application/octet-stream';
}

export function base64ToBlobUrl(base64: string, mime: string): string {
  const byteString = atob(base64.split(',')[1] || '');
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([ab], { type: mime }));
}

// Restore blob URLs from persisted base64 on page load
export async function restoreMediaFromStore() {
  const imgData = await restoreOne('image');
  if (imgData) imageStore.current = imgData;
  const vidData = await restoreOne('video');
  if (vidData) videoStore.current = vidData;
}

export function blobUrlFromStore(type: 'image' | 'video'): string | null {
  const base64 = type === 'image' ? imageStore.current : videoStore.current;
  if (!base64) return null;
  return base64ToBlobUrl(base64, mimeFromDataUrl(base64));
}
