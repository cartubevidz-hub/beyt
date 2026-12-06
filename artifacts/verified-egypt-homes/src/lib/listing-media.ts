const databaseName = 'beyt-listing-media';
const storeName = 'videos';

function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(storeName)) database.createObjectStore(storeName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Video storage could not be opened.'));
  });
}

export async function saveListingVideo(id: string, video: Blob): Promise<void> {
  const database = await openMediaDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      transaction.objectStore(storeName).put(video, id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('The video could not be saved.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('The video could not be saved.'));
    });
  } finally {
    database.close();
  }
}

export async function getListingVideo(id: string): Promise<Blob | null> {
  const database = await openMediaDatabase();
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const request = database.transaction(storeName, 'readonly').objectStore(storeName).get(id);
      request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null);
      request.onerror = () => reject(request.error ?? new Error('The saved video could not be loaded.'));
    });
  } finally {
    database.close();
  }
}

export async function deleteListingVideo(id: string): Promise<void> {
  const database = await openMediaDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      transaction.objectStore(storeName).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('The video could not be removed.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('The video could not be removed.'));
    });
  } finally {
    database.close();
  }
}
