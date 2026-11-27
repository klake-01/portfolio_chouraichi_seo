import { TiptapDoc } from '../pages/admin/cms/types';

export interface IndexedDbDraftRecord {
  articleId: string;
  baseVersion: number;
  title: string;
  slug: string;
  excerpt: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  categoryId: string | null;
  searchIntent: string;
  contentJson: TiptapDoc;
  contentHtml: string;
  updatedAt: string;
  synced: boolean;
}

const DB_NAME = 'yc_cms_recovery_db';
const DB_VERSION = 1;
const STORE_NAME = 'article_drafts';

// Safe in-memory fallback when running in restricted privacy modes without IndexedDB
const memoryFallbackStore = new Map<string, IndexedDbDraftRecord>();

function hasNativeIndexedDb(): boolean {
  return typeof globalThis !== 'undefined' && typeof globalThis.indexedDB !== 'undefined';
}

function openRecoveryDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'articleId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB recovery database'));
  });
}

export async function saveDraftToIndexedDb(record: IndexedDbDraftRecord): Promise<void> {
  const normalized: IndexedDbDraftRecord = {
    ...record,
    updatedAt: record.updatedAt || new Date().toISOString()
  };

  if (!hasNativeIndexedDb()) {
    memoryFallbackStore.set(normalized.articleId, normalized);
    return;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openRecoveryDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(normalized);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
    });
  } catch {
    memoryFallbackStore.set(normalized.articleId, normalized);
  } finally {
    db?.close();
  }
}

export async function getDraftFromIndexedDb(articleId: string): Promise<IndexedDbDraftRecord | null> {
  if (!hasNativeIndexedDb()) {
    return memoryFallbackStore.get(articleId) ?? null;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openRecoveryDatabase();
    const record = await new Promise<IndexedDbDraftRecord | null>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(articleId);
      req.onsuccess = () => resolve((req.result as IndexedDbDraftRecord | undefined) ?? null);
      req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
    });
    return record ?? memoryFallbackStore.get(articleId) ?? null;
  } catch {
    return memoryFallbackStore.get(articleId) ?? null;
  } finally {
    db?.close();
  }
}

export async function markDraftSyncedInIndexedDb(
  articleId: string,
  newBaseVersion: number,
  syncedUpdatedAt?: string
): Promise<void> {
  const existing = await getDraftFromIndexedDb(articleId);
  if (!existing) return;
  await saveDraftToIndexedDb({
    ...existing,
    baseVersion: newBaseVersion,
    updatedAt: syncedUpdatedAt || new Date().toISOString(),
    synced: true
  });
}

export async function removeDraftFromIndexedDb(articleId: string): Promise<void> {
  memoryFallbackStore.delete(articleId);
  if (!hasNativeIndexedDb()) return;

  let db: IDBDatabase | null = null;
  try {
    db = await openRecoveryDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(articleId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal
  } finally {
    db?.close();
  }
}

/**
 * Determines whether a local IndexedDB snapshot contains unsynchronized work
 * newer than the persisted PostgreSQL row.
 */
export function hasUnsyncedNewerDraft(
  draft: IndexedDbDraftRecord | null,
  serverVersion: number,
  serverUpdatedAt: string
): boolean {
  if (!draft || draft.synced) return false;
  if (draft.baseVersion >= serverVersion) return true;
  const localTs = Date.parse(draft.updatedAt);
  const serverTs = Date.parse(serverUpdatedAt);
  if (!Number.isFinite(localTs) || !Number.isFinite(serverTs)) return true;
  return localTs > serverTs;
}
