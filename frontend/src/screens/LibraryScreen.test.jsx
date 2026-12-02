import { describe, test, expect, jest, beforeEach } from '@jest/globals';

const mockNavigate = jest.fn();
const mockSetSelectedSheet = jest.fn();
const mockShowToast = jest.fn();
const mockDownloadSheetAudio = jest.fn();

const mockSheets = [
  {
    id: '10',
    apiId: 10,
    title: 'Dobrado 220',
    composer: 'Estevam Moura',
    category: 'dobrados',
    hasAudio: true,
    audioName: 'dobrado-220.mp3',
    audioMime: 'audio/mpeg',
    audioSize: 3 * 1024 * 1024,
    youtubeUrl: null
  },
  {
    id: '11',
    apiId: 11,
    title: 'Marcha da Festa',
    composer: 'Autor Tradicional',
    category: 'marchas',
    hasAudio: false,
    audioName: null,
    audioMime: null,
    audioSize: null,
    youtubeUrl: 'https://youtu.be/abc123'
  }
];

jest.unstable_mockModule('react-router-dom', () => ({
  useNavigate: () => mockNavigate
}));

jest.unstable_mockModule('@contexts/AuthContext', () => ({
  useAuth: () => ({ user: { isAdmin: false } })
}));

jest.unstable_mockModule('@contexts/DataContext', () => ({
  useData: () => ({
    sheets: mockSheets,
    categories: [{ id: 'dobrados', name: 'Dobrados' }],
    categoriesMap: new Map([['dobrados', { id: 'dobrados', name: 'Dobrados' }]]),
    selectedCategory: null,
    setSelectedCategory: jest.fn(),
    selectedComposer: null,
    setSelectedComposer: jest.fn(),
    favoritesSet: new Set(),
    toggleFavorite: jest.fn()
  })
}));

jest.unstable_mockModule('@contexts/UIContext', () => ({
  useUI: () => ({
    setSelectedSheet: mockSetSelectedSheet,
    showToast: mockShowToast
  })
}));

jest.unstable_mockModule('@utils/audioDownload', () => ({
  downloadSheetAudio: mockDownloadSheetAudio,
  formatAudioMeta: () => 'MP3 · 3 MB'
}));

const { render, screen, waitFor } = await import('@testing-library/react');
const { default: userEvent } = await import('@testing-library/user-event');
const { default: LibraryScreen } = await import('./LibraryScreen');

describe('LibraryScreen — aba Áudios das músicas', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockSetSelectedSheet.mockReset();
    mockShowToast.mockReset();
    mockDownloadSheetAudio.mockReset();
    mockDownloadSheetAudio.mockResolvedValue({ filename: 'Dobrado 220.mp3', size: 1024 });
  });

  test('permite baixar o áudio direto da aba sem abrir o modal da partitura', async () => {
    const user = userEvent.setup();
    render(<LibraryScreen />);

    await user.click(screen.getByRole('tab', { name: 'Áudios das músicas' }));

    const downloadBtn = screen.getByRole('button', { name: 'Baixar áudio de Dobrado 220' });
    expect(downloadBtn).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Baixar áudio de Marcha da Festa' })).not.toBeInTheDocument();
    expect(screen.getByText('Link YouTube')).toBeInTheDocument();

    await user.click(downloadBtn);

    await waitFor(() => expect(mockDownloadSheetAudio).toHaveBeenCalledWith(
      mockSheets[0],
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    ));
    expect(mockShowToast).toHaveBeenCalledWith('Download do áudio iniciado!');
    expect(mockSetSelectedSheet).not.toHaveBeenCalled();
  });

  test('abre a partitura ao clicar no card da música e reporta erro se o download falhar', async () => {
    mockDownloadSheetAudio.mockRejectedValueOnce(new Error('Falha de rede'));
    const user = userEvent.setup();
    render(<LibraryScreen />);

    await user.click(screen.getByRole('tab', { name: 'Áudios das músicas' }));
    await user.click(screen.getByRole('button', { name: 'Baixar áudio de Dobrado 220' }));

    await waitFor(() => expect(mockShowToast).toHaveBeenCalledWith('Falha de rede', 'error'));

    await user.click(screen.getByRole('button', { name: 'Abrir partitura Dobrado 220' }));
    expect(mockSetSelectedSheet).toHaveBeenCalledWith(mockSheets[0]);
  });
});
