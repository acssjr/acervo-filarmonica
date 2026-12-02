// ===== AUDIO DOWNLOAD UTILITY =====
// Utilitário compartilhado para baixar o áudio oficial vinculado a uma partitura.
// Reutiliza URL assinada válida, acompanha progresso e força nome sanitizado.

import { API } from '@services/api';

const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'm4a', 'ogg', 'webm']);

const MIME_TO_EXTENSION = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm'
};

const EXTENSION_TO_MIME = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  webm: 'audio/webm'
};

const MIN_REMAINING_ACCESS_MS = 30_000;

function normalizeMime(mime) {
  return String(mime || '').split(';')[0].trim().toLowerCase();
}

export function resolveAudioExtension(sheet, contentType = '') {
  const rawName = typeof (sheet?.audioName ?? sheet?.audio_name) === 'string'
    ? (sheet.audioName ?? sheet.audio_name).trim()
    : '';
  const nameExt = rawName.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() || '';
  if (AUDIO_EXTENSIONS.has(nameExt)) return nameExt;

  const sheetMime = normalizeMime(sheet?.audioMime ?? sheet?.audio_mime);
  if (MIME_TO_EXTENSION[sheetMime]) return MIME_TO_EXTENSION[sheetMime];

  const responseMime = normalizeMime(contentType);
  if (MIME_TO_EXTENSION[responseMime]) return MIME_TO_EXTENSION[responseMime];

  return 'mp3';
}

export function buildAudioFilename(sheet, contentType = '') {
  const ext = resolveAudioExtension(sheet, contentType);
  const rawTitle = sheet?.title ?? sheet?.titulo ?? '';
  const rawName = sheet?.audioName ?? sheet?.audio_name ?? '';
  const fallbackBase = String(rawName).replace(/\.[^.]+$/, '').trim();
  const base = String(rawTitle).trim() || fallbackBase || 'audio';

  const unsafeChars = new Set(['<', '>', ':', '"', '/', '\\', '|', '?', '*', ';']);
  const safeBase = Array.from(base.normalize('NFKC'))
    .map(ch => {
      const code = ch.charCodeAt(0);
      return code < 32 || code === 127 || unsafeChars.has(ch) ? '_' : ch;
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 170)
    .replace(/\.+$/, '')
    .trim() || 'audio';

  return `${safeBase}.${ext}`;
}

export function buildAudioDownloadUrl(signedUrl) {
  const base = typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'https://localhost';
  const parsed = new URL(signedUrl, base);
  parsed.searchParams.set('download', '1');
  return parsed.toString();
}

export function isSignedAudioAccessValid(access, nowMs = Date.now()) {
  if (!access?.url) return false;
  if (access.expiresAt == null) return true;
  return Number(access.expiresAt) * 1000 - nowMs > MIN_REMAINING_ACCESS_MS;
}

export function formatAudioSize(bytes) {
  const numeric = Number(bytes);
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  if (numeric < 1024 * 1024) {
    return `${Math.max(1, Math.round(numeric / 1024))} KB`;
  }
  return `${(numeric / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
}

export function formatAudioMeta(sheet) {
  const ext = resolveAudioExtension(sheet).toUpperCase();
  const size = formatAudioSize(sheet?.audioSize ?? sheet?.audio_size);
  return [ext, size].filter(Boolean).join(' · ');
}

export function triggerBlobDownload(blob, filename) {
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export async function downloadSheetAudio(sheet, options = {}) {
  const {
    access = null,
    getAccess = (id) => API.getPartituraAudioAccess(id),
    onAccess,
    onProgress,
    signal
  } = options;

  const sheetId = sheet?.apiId ?? sheet?.id;
  if (!sheetId) {
    throw new Error('Partitura inválida para download de áudio');
  }

  let resolvedUrl = access?.url || '';
  let resolvedExpiresAt = access?.expiresAt ?? null;

  if (!isSignedAudioAccessValid(access)) {
    const freshAccess = await getAccess(sheetId);
    if (!freshAccess?.url) {
      throw new Error('Não foi possível obter acesso ao áudio');
    }
    resolvedUrl = freshAccess.url;
    resolvedExpiresAt = freshAccess.expires_at ?? freshAccess.expiresAt ?? null;
    onAccess?.({ url: resolvedUrl, expiresAt: resolvedExpiresAt });
  }

  const downloadUrl = buildAudioDownloadUrl(resolvedUrl);
  const response = await fetch(downloadUrl, { signal });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error || 'Não foi possível baixar o áudio');
  }

  const contentType = response.headers?.get?.('Content-Type') || '';
  const ext = resolveAudioExtension(sheet, contentType);
  const mime = normalizeMime(contentType) || normalizeMime(sheet?.audioMime ?? sheet?.audio_mime) || EXTENSION_TO_MIME[ext] || 'audio/mpeg';
  const filename = buildAudioFilename(sheet, contentType);

  let blob;
  if (typeof onProgress === 'function' && typeof response.body?.getReader === 'function') {
    const headerLength = Number(response.headers?.get?.('Content-Length'));
    const fallbackLength = Number(sheet?.audioSize ?? sheet?.audio_size);
    const total = Number.isFinite(headerLength) && headerLength > 0
      ? headerLength
      : (Number.isFinite(fallbackLength) && fallbackLength > 0 ? fallbackLength : 0);

    const reader = response.body.getReader();
    const chunks = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        onProgress({
          loaded,
          total: total || null,
          percent: total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : null
        });
      }
    }

    blob = new Blob(chunks, { type: mime });
  } else {
    const rawBlob = await response.blob();
    blob = rawBlob.type ? rawBlob : new Blob([rawBlob], { type: mime });
    onProgress?.({ loaded: blob.size, total: blob.size || null, percent: 100 });
  }

  triggerBlobDownload(blob, filename);

  return {
    filename,
    size: blob.size,
    url: resolvedUrl,
    expiresAt: resolvedExpiresAt
  };
}
