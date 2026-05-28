// IndexedDB blob storage with idb-keyval
import { createStore, get, set, del, keys } from 'idb-keyval';

const blobsStore = createStore('chitra', 'blobs');
const metaStore = createStore('chitra', 'meta');

export async function putBlob(id: string, blob: Blob): Promise<void> {
  await set(id, blob, blobsStore);
}
export async function getBlob(id: string): Promise<Blob | undefined> {
  return get(id, blobsStore);
}
export async function delBlob(id: string): Promise<void> {
  await del(id, blobsStore);
  await del(id + ':thumb', blobsStore);
}
export async function listBlobIds(): Promise<IDBValidKey[]> {
  return keys(blobsStore);
}

export async function putMeta(key: string, value: unknown): Promise<void> {
  await set(key, value, metaStore);
}
export async function getMeta<T>(key: string): Promise<T | undefined> {
  return get(key, metaStore) as Promise<T | undefined>;
}
export async function delMeta(key: string): Promise<void> {
  await del(key, metaStore);
}

// Object URL cache to prevent leaks
const urlCache = new Map<string, string>();

export async function getBlobUrl(id: string, useThumb = false): Promise<string | null> {
  const cacheKey = id + (useThumb ? ':thumb-url' : ':url');
  const cached = urlCache.get(cacheKey);
  if (cached) return cached;
  const blob = await getBlob(id + (useThumb ? ':thumb' : ''));
  if (!blob) {
    if (useThumb) return getBlobUrl(id, false);
    return null;
  }
  const url = URL.createObjectURL(blob);
  urlCache.set(cacheKey, url);
  return url;
}
export function revokeBlobUrl(id: string): void {
  for (const key of [id + ':url', id + ':thumb-url']) {
    const url = urlCache.get(key);
    if (url) {
      URL.revokeObjectURL(url);
      urlCache.delete(key);
    }
  }
}
export function clearAllUrls(): void {
  for (const url of urlCache.values()) URL.revokeObjectURL(url);
  urlCache.clear();
}
