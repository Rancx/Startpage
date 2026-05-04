// Media storage: raw blobs in IndexedDB (no base64 encoding/decoding overhead)
// Blob URLs are created ONCE and reused across renders.
const DB_NAME = 'startpage-media';
const DB_VERSION = 1;
const STORE_NAME = 'media';

// In-memory blob URLs — recreated on page load, reused during session
let currentVideoBlobUrl: string | null = null;
let currentImageBlobUrl: string | null = null;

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

async function storeBlob(key: string, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    db.close();
  } catch { /* IndexedDB unavailable */ }
}

async function loadBlob(key: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

async function removeBlob(key: string): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    db.close();
  } catch { /* ignore */ }
}

export const mediaStore = {
  // Store video as raw Blob (from File upload), create blob URL immediately
  async setVideo(file: File): Promise<string> {
    // Revoke previous blob URL
    if (currentVideoBlobUrl) URL.revokeObjectURL(currentVideoBlobUrl);
    currentVideoBlobUrl = URL.createObjectURL(file);
    await storeBlob('video', file);
    return currentVideoBlobUrl;
  },

  getVideoUrl(): string | null {
    return currentVideoBlobUrl;
  },

  // Image: store as Blob too, but also keep base64 for export compatibility
  async setImage(file: File): Promise<string> {
    if (currentImageBlobUrl) URL.revokeObjectURL(currentImageBlobUrl);
    currentImageBlobUrl = URL.createObjectURL(file);
    await storeBlob('image', file);
    return currentImageBlobUrl;
  },

  getImageUrl(): string | null {
    return currentImageBlobUrl;
  },

  // Recover blob URLs from IndexedDB on page load.
  // Uses pre-loaded result from <script> in HTML if available (frame-0 video).
  async restore(): Promise<{ videoUrl: string | null; imageUrl: string | null }> {
    // Check for pre-boot result (set by inline script in HTML before React mounts)
    const win = window as unknown as { __mediaPromise?: Promise<{ videoUrl: string | null; imageUrl: string | null }> };
    const preloaded = win.__mediaPromise ? await win.__mediaPromise : null;
    delete win.__mediaPromise;

    if (preloaded) {
      currentVideoBlobUrl = preloaded.videoUrl;
      currentImageBlobUrl = preloaded.imageUrl;
      return preloaded;
    }

    // Fallback: read IndexedDB directly
    const [videoBlob, imageBlob] = await Promise.all([loadBlob('video'), loadBlob('image')]);
    if (videoBlob) {
      if (currentVideoBlobUrl) URL.revokeObjectURL(currentVideoBlobUrl);
      currentVideoBlobUrl = URL.createObjectURL(videoBlob);
    }
    if (imageBlob) {
      if (currentImageBlobUrl) URL.revokeObjectURL(currentImageBlobUrl);
      currentImageBlobUrl = URL.createObjectURL(imageBlob);
    }
    return { videoUrl: currentVideoBlobUrl, imageUrl: currentImageBlobUrl };
  },

  // Export: convert stored blobs back to base64 for JSON export
  async exportMedia(): Promise<{ image?: string; video?: string }> {
    const result: { image?: string; video?: string } = {};
    const [videoBlob, imageBlob] = await Promise.all([loadBlob('video'), loadBlob('image')]);
    if (imageBlob) result.image = await blobToBase64(imageBlob);
    if (videoBlob) result.video = await blobToBase64(videoBlob);
    return result;
  },

  // Import: convert base64 back to blobs
  async importMedia(data: { image?: string; video?: string }) {
    if (data.video) {
      if (currentVideoBlobUrl) URL.revokeObjectURL(currentVideoBlobUrl);
      const blob = base64ToBlob(data.video);
      currentVideoBlobUrl = URL.createObjectURL(blob);
      await storeBlob('video', blob);
    }
    if (data.image) {
      if (currentImageBlobUrl) URL.revokeObjectURL(currentImageBlobUrl);
      const blob = base64ToBlob(data.image);
      currentImageBlobUrl = URL.createObjectURL(blob);
      await storeBlob('image', blob);
    }
  },

  clear() {
    if (currentVideoBlobUrl) URL.revokeObjectURL(currentVideoBlobUrl);
    if (currentImageBlobUrl) URL.revokeObjectURL(currentImageBlobUrl);
    currentVideoBlobUrl = null;
    currentImageBlobUrl = null;
    removeBlob('video');
    removeBlob('image');
  },
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string): Blob {
  const mimeMatch = /^data:([^;]+)/.exec(base64);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const byteString = atob(base64.split(',')[1] || '');
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
  return new Blob([ab], { type: mime });
}
