const RAW_API_URL = import.meta.env.VITE_API_URL;

/**
 * Mengambil dan memvalidasi URL dasar API dari environment variable Vite.
 * @returns {string} URL endpoint catatan.
 */
function getApiUrl() {
  if (!RAW_API_URL || typeof RAW_API_URL !== 'string' || !RAW_API_URL.trim()) {
    throw new Error(
      'Konfigurasi VITE_API_URL belum diatur. Salin .env.example menjadi .env terlebih dahulu.'
    );
  }
  return RAW_API_URL.trim().replace(/\/+$/, '');
}

/**
 * Menjalankan fetch dan melempar Error informatif apabila status HTTP tidak ok.
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function requestJson(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let serverMessage = '';
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text);
          serverMessage = parsed?.message || parsed?.error || text;
        } catch {
          serverMessage = text;
        }
      }
    } catch {
      // Abaikan kegagalan membaca body error; gunakan status HTTP sebagai fallback.
    }

    const detail = serverMessage ? `: ${serverMessage}` : '';
    throw new Error(`Permintaan gagal (${response.status} ${response.statusText})${detail}`);
  }

  return response.json();
}

/**
 * Mengambil seluruh daftar catatan dari API.
 * @returns {Promise<Array<Object>>}
 */
export async function fetchNotes() {
  const endpoint = getApiUrl();
  const data = await requestJson(endpoint, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });
  return Array.isArray(data) ? data : [];
}

/**
 * Membuat catatan baru pada API.
 * @param {{ title: string, content: string, category: string, color: string, createdAt?: string }} noteData
 * @returns {Promise<Object>}
 */
export async function createNote(noteData) {
  const endpoint = getApiUrl();
  const payload = {
    title: noteData.title,
    content: noteData.content,
    category: noteData.category,
    color: noteData.color,
    createdAt: noteData.createdAt ?? new Date().toISOString(),
  };

  return requestJson(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
}
