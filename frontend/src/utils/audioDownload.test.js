import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals';
import {
  buildAudioDownloadUrl,
  buildAudioFilename,
  downloadSheetAudio,
  formatAudioMeta,
  formatAudioSize,
  isSignedAudioAccessValid,
  resolveAudioExtension
} from './audioDownload';

describe('audioDownload', () => {
  let originalFetch;
  let originalCreateObjectURL;
  let originalRevokeObjectURL;
  let clickSpy;

  beforeEach(() => {
    jest.useFakeTimers();
    originalFetch = globalThis.fetch;
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = jest.fn(() => 'blob:audio-test');
    URL.revokeObjectURL = jest.fn();
    clickSpy = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    globalThis.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    clickSpy.mockRestore();
  });

  test('resolve extensão pelo nome original, mime ou fallback mp3', () => {
    expect(resolveAudioExtension({ audioName: 'gravacao.WAV', audioMime: 'audio/mpeg' })).toBe('wav');
    expect(resolveAudioExtension({ audio_name: 'faixa.m4a' })).toBe('m4a');
    expect(resolveAudioExtension({ audioMime: 'audio/ogg' })).toBe('ogg');
    expect(resolveAudioExtension({}, 'audio/webm; codecs=opus')).toBe('webm');
    expect(resolveAudioExtension({})).toBe('mp3');
  });

  test('monta nome de arquivo sanitizado usando título e preservando extensão', () => {
    expect(buildAudioFilename({ title: 'Dobrado: N° 7 / Oficial', audioName: 'rec.wav' })).toBe('Dobrado_ N° 7 _ Oficial.wav');
    expect(buildAudioFilename({ titulo: 'Marcha 25 de Março', audio_mime: 'audio/mp4' })).toBe('Marcha 25 de Março.m4a');
    expect(buildAudioFilename({ audioName: 'ensaio_final.ogg' })).toBe('ensaio_final.ogg');
    expect(buildAudioFilename({})).toBe('audio.mp3');
  });

  test('adiciona download=1 preservando parâmetros assinados', () => {
    const result = buildAudioDownloadUrl('https://api.test/api/partituras/7/audio/stream?exp=9999&sig=abc');
    const parsed = new URL(result);
    expect(parsed.searchParams.get('exp')).toBe('9999');
    expect(parsed.searchParams.get('sig')).toBe('abc');
    expect(parsed.searchParams.get('download')).toBe('1');
  });

  test('valida expiração da URL assinada com margem de segurança', () => {
    const now = 1_000_000;
    expect(isSignedAudioAccessValid({ url: 'https://api.test/a', expiresAt: 1060 }, now)).toBe(true);
    expect(isSignedAudioAccessValid({ url: 'https://api.test/a', expiresAt: 1010 }, now)).toBe(false);
    expect(isSignedAudioAccessValid(null, now)).toBe(false);
  });

  test('formata tamanho e metadados do áudio em PT-BR', () => {
    expect(formatAudioSize(512 * 1024)).toBe('512 KB');
    expect(formatAudioSize(4.5 * 1024 * 1024)).toBe('4,5 MB');
    expect(formatAudioSize(null)).toBeNull();
    expect(formatAudioMeta({ audioName: 'faixa.mp3', audioSize: 2 * 1024 * 1024 })).toBe('MP3 · 2 MB');
    expect(formatAudioMeta({ audioMime: 'audio/wav' })).toBe('WAV');
  });

  test('obtém URL assinada, baixa bytes e dispara download com nome correto', async () => {
    const getAccess = jest.fn().mockResolvedValue({
      url: 'https://api.test/api/partituras/7/audio/stream?exp=9999999999&sig=abc',
      expires_at: 9999999999
    });
    const onAccess = jest.fn();
    const audioBlob = new Blob([new Uint8Array([0x49, 0x44, 0x33])], { type: 'audio/mpeg' });
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'Content-Type': 'audio/mpeg' }),
      blob: jest.fn().mockResolvedValue(audioBlob)
    });

    const appendSpy = jest.spyOn(document.body, 'appendChild');
    const result = await downloadSheetAudio(
      { id: '7', title: 'Dobrado 220', audioName: 'oficial.mp3', audioMime: 'audio/mpeg' },
      { getAccess, onAccess }
    );

    expect(getAccess).toHaveBeenCalledWith('7');
    expect(onAccess).toHaveBeenCalledWith({
      url: 'https://api.test/api/partituras/7/audio/stream?exp=9999999999&sig=abc',
      expiresAt: 9999999999
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.test/api/partituras/7/audio/stream?exp=9999999999&sig=abc&download=1',
      { signal: undefined }
    );
    expect(result.filename).toBe('Dobrado 220.mp3');
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const anchor = appendSpy.mock.calls.find(([node]) => node?.tagName === 'A')?.[0];
    expect(anchor?.download).toBe('Dobrado 220.mp3');
    expect(anchor?.href).toBe('blob:audio-test');
    appendSpy.mockRestore();

    jest.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:audio-test');
  });

  test('reutiliza URL assinada válida e reporta progresso via ReadableStream', async () => {
    const getAccess = jest.fn();
    const onProgress = jest.fn();
    const chunks = [new Uint8Array([1, 2, 3, 4]), new Uint8Array([5, 6, 7, 8])];
    let index = 0;

    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'Content-Type': 'audio/wav', 'Content-Length': '8' }),
      body: {
        getReader: () => ({
          read: async () => index < chunks.length
            ? { done: false, value: chunks[index++] }
            : { done: true, value: undefined }
        })
      }
    });

    const futureExp = Math.floor(Date.now() / 1000) + 600;
    const result = await downloadSheetAudio(
      { id: '9', title: 'Marcha', audioMime: 'audio/wav' },
      {
        access: { url: 'https://api.test/api/partituras/9/audio/stream?exp=1&sig=z', expiresAt: futureExp },
        getAccess,
        onProgress
      }
    );

    expect(getAccess).not.toHaveBeenCalled();
    expect(onProgress).toHaveBeenNthCalledWith(1, { loaded: 4, total: 8, percent: 50 });
    expect(onProgress).toHaveBeenNthCalledWith(2, { loaded: 8, total: 8, percent: 100 });
    expect(result.filename).toBe('Marcha.wav');
    expect(result.size).toBe(8);
  });

  test('propaga mensagem de erro da API quando o download falha', async () => {
    const getAccess = jest.fn().mockResolvedValue({
      url: 'https://api.test/api/partituras/7/audio/stream?exp=1&sig=a',
      expires_at: Math.floor(Date.now() / 1000) + 600
    });
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: jest.fn().mockResolvedValue({ error: 'Arquivo de áudio indisponível' })
    });

    await expect(downloadSheetAudio({ id: '7', title: 'Teste' }, { getAccess }))
      .rejects.toThrow('Arquivo de áudio indisponível');
  });
});
