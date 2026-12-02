import { describe, expect, jest, test } from '@jest/globals';
import { PDFDocument } from 'pdf-lib';
import { buildMergedPartsPdf, buildPrintFilename } from './printPdf';

const createPdfBytes = async (pageCount, pageWidth = 595) => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    doc.addPage([pageWidth + i * 10, 842]);
  }
  const bytes = await doc.save();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
};

describe('printPdf', () => {
  test('monta um único PDF concatenando todas as partes na ordem tradicional de banda', async () => {
    const trompetePdf = await createPdfBytes(2, 500);
    const flautaPdf = await createPdfBytes(1, 400);
    const gradePdf = await createPdfBytes(3, 600);

    const buffersById = {
      10: trompetePdf,
      20: flautaPdf,
      30: gradePdf
    };

    const progressEvents = [];
    const result = await buildMergedPartsPdf({
      sheetTitle: 'Constelação',
      totalAvailableCount: 3,
      // Passadas fora de ordem de propósito
      partes: [
        { id: 10, instrumento: 'Trompete Bb 1' },
        { id: 20, instrumento: 'Flauta' },
        { id: 30, instrumento: 'Grade' }
      ],
      fetchParteBuffer: jest.fn(async (parte) => buffersById[parte.id]),
      onProgress: (info) => progressEvents.push(info)
    });

    expect(result.includedPartes.map((p) => p.instrumento)).toEqual([
      'Grade',
      'Flauta',
      'Trompete Bb 1'
    ]);
    expect(result.failedPartes).toEqual([]);
    expect(result.pageCount).toBe(6);
    expect(result.filename).toBe('Constelação - Todas as partes (3).pdf');
    expect(progressEvents.some((e) => e.stage === 'merging')).toBe(true);

    // Verifica ordem real das páginas no PDF gerado pelas larguras distintas
    const mergedBytes = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(result.blob);
    });
    const loaded = await PDFDocument.load(mergedBytes);
    expect(loaded.getPageCount()).toBe(6);
    const widths = loaded.getPages().map((page) => Math.round(page.getWidth()));
    expect(widths).toEqual([600, 610, 620, 400, 500, 510]);
  });

  test('mantém partes válidas e reporta falhas parciais sem travar a montagem', async () => {
    const flautaPdf = await createPdfBytes(1, 420);
    const result = await buildMergedPartsPdf({
      sheetTitle: 'Dois Corações',
      totalAvailableCount: 4,
      partes: [
        { id: 1, instrumento: 'Trompete Bb 1' },
        { id: 2, instrumento: 'Flauta' }
      ],
      fetchParteBuffer: jest.fn(async (parte) => {
        if (parte.id === 1) throw new Error('Arquivo ausente no R2');
        return flautaPdf;
      })
    });

    expect(result.includedPartes.map((p) => p.instrumento)).toEqual(['Flauta']);
    expect(result.failedPartes).toHaveLength(1);
    expect(result.failedPartes[0].parte.instrumento).toBe('Trompete Bb 1');
    expect(result.pageCount).toBe(1);
  });

  test('gera nomes limpos para 1 parte, seleção parcial e todas as partes', () => {
    expect(buildPrintFilename('Senhora: Sant/Anna', [{ instrumento: 'Clarinete Bb 1' }], 10))
      .toBe('Senhora Sant Anna - Clarinete Bb 1.pdf');
    expect(buildPrintFilename('Constelação', [{ instrumento: 'Flauta' }, { instrumento: 'Caixa' }], 10))
      .toBe('Constelação - 2 partes.pdf');
    expect(buildPrintFilename('Constelação', [{ instrumento: 'Flauta' }, { instrumento: 'Caixa' }], 2))
      .toBe('Constelação - Todas as partes (2).pdf');
  });
});
