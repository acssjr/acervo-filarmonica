import { describe, expect, jest, test, beforeEach, beforeAll, afterAll } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PDFDocument } from 'pdf-lib';
import PrintPartsModal from './PrintPartsModal';

const createPdfBytes = async (pageCount = 1) => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    doc.addPage([595, 842]);
  }
  const bytes = await doc.save();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
};

const samplePartes = [
  { id: 30, instrumento: 'Caixa' },
  { id: 20, instrumento: 'Trompete Bb 1' },
  { id: 21, instrumento: 'Trompete Bb 2' },
  { id: 10, instrumento: 'Flauta' },
  { id: 1, instrumento: 'Grade' }
];

const originalCreateObjectURL = global.URL?.createObjectURL;
const originalRevokeObjectURL = global.URL?.revokeObjectURL;

describe('PrintPartsModal', () => {
  beforeAll(() => {
    global.URL.createObjectURL = jest.fn(() => 'blob:print-test-url');
    global.URL.revokeObjectURL = jest.fn();
  });

  afterAll(() => {
    global.URL.createObjectURL = originalCreateObjectURL;
    global.URL.revokeObjectURL = originalRevokeObjectURL;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('oferece escolha entre meu instrumento, seleção de partes e impressão de todas em ordem', () => {
    render(
      <PrintPartsModal
        isOpen={true}
        sheet={{ id: 5, title: 'Constelação', composer: 'Estevam Moura' }}
        partes={samplePartes}
        userInstrument="Trompete Bb"
        isMaestro={false}
        onClose={jest.fn()}
        showToast={jest.fn()}
      />
    );

    expect(screen.getByRole('dialog', { name: /imprimir partitura/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /meu instrumento \(trompete bb\)/i })).toBeInTheDocument();
    expect(screen.getByText(/2 partes em ordem: trompete bb 1, trompete bb 2/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /selecionar partes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /imprimir todas as partes em ordem \(5\)/i })).toBeInTheDocument();
  });

  test('permite selecionar todas as partes e montar um único PDF ordenado', async () => {
    const user = userEvent.setup();
    const fetchParteBuffer = jest.fn(async () => createPdfBytes(1));
    const onPreviewPdf = jest.fn();
    const showToast = jest.fn();

    render(
      <PrintPartsModal
        isOpen={true}
        sheet={{ id: 5, title: 'Constelação' }}
        partes={samplePartes}
        userInstrument="Trompete Bb"
        isMaestro={false}
        onClose={jest.fn()}
        onPreviewPdf={onPreviewPdf}
        showToast={showToast}
        fetchParteBuffer={fetchParteBuffer}
      />
    );

    // Entra no seletor de partes
    await user.click(screen.getByRole('button', { name: /selecionar partes/i }));

    // Seleciona todas as partes
    await user.click(screen.getByRole('button', { name: /selecionar todas \(5\)/i }));
    expect(screen.getByRole('button', { name: /desmarcar todas/i })).toBeInTheDocument();

    // Monta e imprime
    await user.click(screen.getByRole('button', { name: /imprimir todas \(5\)/i }));

    await waitFor(() => {
      expect(screen.getByText('PDF pronto para impressão')).toBeInTheDocument();
    });

    expect(screen.getByText(/5 partes em ordem · 5 páginas/i)).toBeInTheDocument();
    // Verifica ordem tradicional de banda no resumo
    const orderBox = screen.getByLabelText(/ordem das partes incluídas no pdf/i);
    expect(orderBox).toHaveTextContent(
      '01. Grade · 02. Flauta · 03. Trompete Bb 1 · 04. Trompete Bb 2 · 05. Caixa'
    );

    // Verifica botão Visualizar passando blob URL para o PDFViewerModal
    await user.click(screen.getByRole('button', { name: /visualizar/i }));
    expect(onPreviewPdf).toHaveBeenCalledWith(expect.objectContaining({
      blobUrl: 'blob:print-test-url',
      title: 'Constelação',
      instrument: '5 partes em ordem'
    }));
  });

  test('permite marcar apenas uma família (ex.: Metais) e fecha com Escape', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();

    render(
      <PrintPartsModal
        isOpen={true}
        sheet={{ id: 5, title: 'Constelação' }}
        partes={samplePartes}
        userInstrument="Flauta"
        isMaestro={false}
        onClose={onClose}
      />
    );

    await user.click(screen.getByRole('button', { name: /selecionar partes/i }));
    await user.click(screen.getByRole('button', { name: /metais \(2\)/i }));

    expect(screen.getByRole('button', { name: /^imprimir \(2\)$/i })).toBeEnabled();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
