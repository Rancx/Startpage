// Large media storage kept OUTSIDE the reactive Zustand store
// to avoid expensive shallow comparisons on multi-MB base64 strings.
const imageStore: { current: string } = { current: '' };
const videoStore: { current: string } = { current: '' };

function persistOne(key: string, value: string) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch { /* quota exceeded */ }
}

export const mediaStore = {
  setImage(base64: string) {
    imageStore.current = base64;
    persistOne('startpage:media:image', base64);
  },
  getImage(): string { return imageStore.current; },
  setVideo(base64: string) {
    videoStore.current = base64;
    persistOne('startpage:media:video', base64);
  },
  getVideo(): string { return videoStore.current; },

  // For import/export: include media blobs alongside config JSON
  exportMedia(): { image?: string; video?: string } {
    const result: { image?: string; video?: string } = {};
    if (imageStore.current) result.image = imageStore.current;
    if (videoStore.current) result.video = videoStore.current;
    return result;
  },

  importMedia(data: { image?: string; video?: string }) {
    if (data.image) imageStore.current = data.image;
    if (data.video) videoStore.current = data.video;
  },

  clear() {
    imageStore.current = '';
    videoStore.current = '';
  },
};

// Create a blob URL from base64 data. The returned URL is a short
// string like "blob:http://..." that can be stored in Zustand safely.
export function base64ToBlobUrl(base64: string, mime: string): string {
  const byteString = atob(base64.split(',')[1] || '');
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([ab], { type: mime }));
}

// Extract mime type from data URL
function mimeFromDataUrl(dataUrl: string): string {
  const m = /^data:([^;]+)/.exec(dataUrl);
  return m ? m[1] : 'application/octet-stream';
}

// Restore blob URLs from stored base64 on page load
export function restoreMediaFromStore() {
  // Revoke old blob URLs to free memory
  // (new ones will be created on next load anyway)

  // Check the hidden localStorage keys for persisted media
  try {
    const imgData = localStorage.getItem('startpage:media:image');
    if (imgData) {
      imageStore.current = imgData;
    }
    const vidData = localStorage.getItem('startpage:media:video');
    if (vidData) {
      videoStore.current = vidData;
    }
  } catch { /* ignore */ }
}

export function persistMediaToStorage() {
  try {
    if (imageStore.current) {
      localStorage.setItem('startpage:media:image', imageStore.current);
    } else {
      localStorage.removeItem('startpage:media:image');
    }
    if (videoStore.current) {
      localStorage.setItem('startpage:media:video', videoStore.current);
    } else {
      localStorage.removeItem('startpage:media:video');
    }
  } catch {
    // Storage full — base64 may exceed quota. Silently fail;
    // the current session still works via blob URL.
  }
}

export function blobUrlFromStore(type: 'image' | 'video'): string | null {
  const base64 = type === 'image' ? imageStore.current : videoStore.current;
  if (!base64) return null;
  return base64ToBlobUrl(base64, mimeFromDataUrl(base64));
}
