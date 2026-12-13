// Auth token is kept strictly in memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errMsg =
      (data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : null) || `Permintaan gagal (${res.status})`;
    throw new Error(errMsg);
  }

  return data as T;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadMediaFile(
  file: File,
  folder: 'kegiatan' | 'dokumentasi' | 'pengumuman' | 'surat'
): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error(`Ukuran file "${file.name}" melebihi batas 5 MB.`);
  }
  const dataUrl = await fileToDataUrl(file);
  const result = await apiFetch<{ url: string }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({
      dataUrl,
      fileName: file.name,
      folder,
    }),
  });
  return result.url;
}
