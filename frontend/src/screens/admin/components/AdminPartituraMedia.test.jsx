import { describe, test, expect, jest, beforeEach } from '@jest/globals';

const mockDownloadSheetAudio = jest.fn();
const mockUploadAudio = jest.fn();
const mockRemoveAudio = jest.fn();
const mockUpdateYoutube = jest.fn();

jest.unstable_mockModule('@utils/audioDownload', () => ({
  downloadSheetAudio: mockDownloadSheetAudio
}));

jest.unstable_mockModule('@services/api', () => ({
  API: {
    uploadPartituraAudio: mockUploadAudio,
    removePartituraAudio: mockRemoveAudio,
    updatePartituraYoutube: mockUpdateYoutube
  }
}));

const { render, screen, waitFor } = await import('@testing-library/react');
const { default: userEvent } = await import('@testing-library/user-event');
const { default: AdminPartituraMedia } = await import('./AdminPartituraMedia');

describe('AdminPartituraMedia', () => {
  beforeEach(() => {
    mockDownloadSheetAudio.mockReset();
    mockUploadAudio.mockReset();
    mockRemoveAudio.mockReset();
    mockUpdateYoutube.mockReset();
    mockDownloadSheetAudio.mockResolvedValue({ filename: 'Dobrado 220.mp3', size: 1200 });
  });

  test('exibe e executa o botão Baixar áudio quando a partitura possui áudio oficial', async () => {
    const showToast = jest.fn();
    const partitura = {
      id: 7,
      titulo: 'Dobrado 220',
      has_audio: true,
      audio_name: 'dobrado.mp3',
      audio_mime: 'audio/mpeg',
      audio_size: 2 * 1024 * 1024
    };
    const user = userEvent.setup();
    render(<AdminPartituraMedia partitura={partitura} onUpdate={jest.fn()} showToast={showToast} />);

    await user.click(screen.getByRole('button', { name: 'Baixar áudio' }));

    await waitFor(() => expect(mockDownloadSheetAudio).toHaveBeenCalledWith(
      partitura,
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    ));
    expect(showToast).toHaveBeenCalledWith('Download do áudio iniciado!');
  });

  test('não exibe o botão Baixar áudio quando a partitura não tem áudio anexado', () => {
    render(
      <AdminPartituraMedia
        partitura={{ id: 8, titulo: 'Sem áudio', has_audio: false }}
        onUpdate={jest.fn()}
        showToast={jest.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Baixar áudio' })).not.toBeInTheDocument();
  });

  test('exibe toast de erro quando o download falha', async () => {
    mockDownloadSheetAudio.mockRejectedValueOnce(new Error('Áudio indisponível'));
    const showToast = jest.fn();
    const user = userEvent.setup();
    render(
      <AdminPartituraMedia
        partitura={{ id: 7, titulo: 'Dobrado 220', has_audio: true, audio_name: 'dobrado.mp3' }}
        onUpdate={jest.fn()}
        showToast={showToast}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Baixar áudio' }));

    await waitFor(() => expect(showToast).toHaveBeenCalledWith('Áudio indisponível', 'error'));
  });
});
