// ===== PRINT PDF ASSEMBLY & PRINT HELPER =====
// Monta um PDF único com as partes selecionadas na ordem tradicional de banda
// e dispara impressão sem bloqueio de pop-up.

import { sortPartesInBandOrder } from './partOrder';

const FETCH_CONCURRENCY = 3;

const createAbortError = () => {
  const err = new Error('Operação cancelada');
  err.name = 'AbortError';
  return err;
};

export const sanitizePdfFilename = (value = 'partitura') =>
  String(value)
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'partitura';

export const buildPrintFilename = (sheetTitle, includedPartes, totalAvailableCount = 0) => {
  const safeTitle = sanitizePdfFilename(sheetTitle || 'Partitura');
  if (!Array.isArray(includedPartes) || includedPartes.length === 0) {
    return `${safeTitle}.pdf`;
  }
  if (includedPartes.length === 1) {
    const safeInst = sanitizePdfFilename(includedPartes[0].instrumento || 'Parte');
    return `${safeTitle} - ${safeInst}.pdf`;
  }
  if (totalAvailableCount > 1 && includedPartes.length === totalAvailableCount) {
    return `${safeTitle} - Todas as partes (${includedPartes.length}).pdf`;
  }
  return `${safeTitle} - ${includedPartes.length} partes.pdf`;
};

export const fetchPartePdfBuffer = async (parteId, { apiBaseUrl, token, signal, viewMode = true } = {}) => {
  const query = viewMode ? '?action=view' : '';
  const headers = {
    'X-Requested-With': 'XMLHttpRequest'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBaseUrl}/api/download/parte/${parteId}${query}`, {
    headers,
    signal
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Erro HTTP ${response.status}`);
  }

  const buffer = await response.arrayBuffer();
  if (!buffer || buffer.byteLength === 0) {
    throw new Error('Arquivo PDF vazio');
  }
  return buffer;
};

/**
 * Busca e monta um único PDF contendo as partes selecionadas na ordem tradicional de banda.
 * Para 1 parte, retorna o PDF diretamente sem carregar pdf-lib.
 * Para 2+ partes, faz lazy import de pdf-lib e concatena todas as páginas em ordem.
 */
export const buildMergedPartsPdf = async ({
  sheetTitle,
  partes,
  totalAvailableCount = 0,
  fetchParteBuffer,
  onProgress,
  signal
}) => {
  const ordered = sortPartesInBandOrder(partes);
  if (ordered.length === 0) {
    throw new Error('Selecione ao menos uma parte para imprimir.');
  }
  if (signal?.aborted) {
    throw createAbortError();
  }

  // Caminho rápido para 1 única parte (evita custo de carregar pdf-lib)
  if (ordered.length === 1) {
    const [parte] = ordered;
    onProgress?.({
      stage: 'fetching',
      completed: 0,
      total: 1,
      currentInstrument: parte.instrumento
    });

    const buffer = await fetchParteBuffer(parte, signal);
    if (signal?.aborted) {
      throw createAbortError();
    }

    onProgress?.({
      stage: 'done',
      completed: 1,
      total: 1,
      currentInstrument: parte.instrumento
    });

    const blob = new Blob([buffer], { type: 'application/pdf' });
    return {
      blob,
      filename: buildPrintFilename(sheetTitle, ordered, totalAvailableCount),
      pageCount: null,
      includedPartes: ordered,
      failedPartes: []
    };
  }

  // Busca em paralelo limitado (preservando índice exato de ordenação)
  const results = new Array(ordered.length);
  let nextIndex = 0;
  let completed = 0;

  onProgress?.({
    stage: 'fetching',
    completed: 0,
    total: ordered.length,
    currentInstrument: ordered[0].instrumento
  });

  const worker = async () => {
    while (nextIndex < ordered.length) {
      if (signal?.aborted) {
        throw createAbortError();
      }
      const currentIdx = nextIndex++;
      const parte = ordered[currentIdx];

      try {
        const buffer = await fetchParteBuffer(parte, signal);
        results[currentIdx] = { ok: true, parte, buffer };
      } catch (error) {
        if (error?.name === 'AbortError' || signal?.aborted) {
          throw createAbortError();
        }
        results[currentIdx] = {
          ok: false,
          parte,
          reason: error?.message || 'Falha ao carregar PDF'
        };
      }

      completed += 1;
      onProgress?.({
        stage: 'fetching',
        completed,
        total: ordered.length,
        currentInstrument: parte.instrumento
      });
    }
  };

  const workerCount = Math.min(FETCH_CONCURRENCY, ordered.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (signal?.aborted) {
    throw createAbortError();
  }

  onProgress?.({
    stage: 'merging',
    completed: ordered.length,
    total: ordered.length,
    currentInstrument: ''
  });

  const { PDFDocument } = await import('pdf-lib');
  const mergedPdf = await PDFDocument.create();
  const includedPartes = [];
  const failedPartes = [];

  for (const item of results) {
    if (signal?.aborted) {
      throw createAbortError();
    }
    if (!item || !item.ok) {
      if (item?.parte) {
        failedPartes.push({ parte: item.parte, reason: item.reason || 'Arquivo indisponível' });
      }
      continue;
    }

    try {
      const sourceDoc = await PDFDocument.load(item.buffer, { ignoreEncryption: true });
      const copiedPages = await mergedPdf.copyPages(sourceDoc, sourceDoc.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
      includedPartes.push(item.parte);
    } catch (error) {
      failedPartes.push({
        parte: item.parte,
        reason: error?.message || 'PDF incompatível ou corrompido'
      });
    }
  }

  if (mergedPdf.getPageCount() === 0 || includedPartes.length === 0) {
    throw new Error('Não foi possível montar o PDF com as partes selecionadas.');
  }

  mergedPdf.setTitle(sanitizePdfFilename(`${sheetTitle || 'Partitura'} - ${includedPartes.length} partes`));
  mergedPdf.setCreator('Acervo Digital — S.F. 25 de Março');

  const mergedBytes = await mergedPdf.save();
  if (signal?.aborted) {
    throw createAbortError();
  }

  const blob = new Blob([mergedBytes], { type: 'application/pdf' });
  onProgress?.({
    stage: 'done',
    completed: ordered.length,
    total: ordered.length,
    currentInstrument: ''
  });

  return {
    blob,
    filename: buildPrintFilename(sheetTitle, includedPartes, totalAvailableCount),
    pageCount: mergedPdf.getPageCount(),
    includedPartes,
    failedPartes
  };
};

const isMobileUserAgent = () => {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
};

/**
 * Dispara o diálogo nativo de impressão para uma Blob URL de PDF.
 * Em desktop usa iframe oculto (evita bloqueio de pop-up após operações assíncronas).
 * Em mobile abre em nova aba como fallback seguro.
 */
export const triggerPdfPrint = (blobUrl) => {
  if (!blobUrl || typeof document === 'undefined') {
    return { method: 'none', opened: false };
  }

  if (isMobileUserAgent()) {
    const win = window.open(blobUrl, '_blank', 'noopener');
    return { method: 'window', opened: Boolean(win) };
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.title = 'Impressão de partitura';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  iframe.onload = () => {
    try {
      const win = iframe.contentWindow;
      if (!win) {
        cleanup();
        return;
      }
      win.addEventListener?.('afterprint', cleanup, { once: true });
      win.focus();
      win.print();
    } catch {
      window.open(blobUrl, '_blank', 'noopener');
      cleanup();
    }
    window.setTimeout(cleanup, 60000);
  };

  iframe.src = blobUrl;
  document.body.appendChild(iframe);
  return { method: 'iframe', opened: true };
};

export const savePdfBlob = (blob, filename) => {
  if (!blob || typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'partitura.pdf';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    URL.revokeObjectURL(url);
  }, 250);
};
