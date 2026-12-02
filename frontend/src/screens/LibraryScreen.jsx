// ===== LIBRARY SCREEN =====
// Tela de biblioteca com categorias e partituras
// Suporta navegacao via URL: /acervo, /acervo/:categoria, /acervo/:categoria/:partituraId
// Categorias carregadas da API via DataContext
// Otimizado: usa Set para O(1) lookups de favoritos

import { useMemo, useEffect, useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LoaderCircle } from 'lucide-react';
import { useAuth } from '@contexts/AuthContext';
import { useData } from '@contexts/DataContext';
import { useUI } from '@contexts/UIContext';
import { Icons } from '@constants/icons';
import { downloadSheetAudio, formatAudioMeta } from '@utils/audioDownload';
import Header from '@components/common/Header';
import IconButton from '@components/common/IconButton';
import EmptyState from '@components/common/EmptyState';
import CategoryCard from '@components/music/CategoryCard';
import FileCard from '@components/music/FileCard';
import './LibraryScreen.css';

const LibraryScreen = ({ categoryFromUrl, sheetIdFromUrl }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    sheets,
    categories, categoriesMap,
    selectedCategory, setSelectedCategory,
    selectedComposer, setSelectedComposer,
    favoritesSet, toggleFavorite
  } = useData();
  const { setSelectedSheet, showToast } = useUI();
  const [audioTab, setAudioTab] = useState(false);
  const [audioQuery, setAudioQuery] = useState('');
  const [downloadingAudios, setDownloadingAudios] = useState({});
  const downloadControllersRef = useRef(new Map());

  useEffect(() => {
    const controllers = downloadControllersRef.current;
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
    };
  }, []);

  const audioSheets = useMemo(() => sheets.filter(sheet => {
    if (!sheet.hasAudio && !sheet.youtubeUrl) return false;
    const query = audioQuery.trim().toLocaleLowerCase('pt-BR');
    return !query || `${sheet.title} ${sheet.composer}`.toLocaleLowerCase('pt-BR').includes(query);
  }), [sheets, audioQuery]);

  const handleDownloadAudio = useCallback(async (sheet) => {
    const key = String(sheet.id);
    if (downloadControllersRef.current.has(key)) return;

    const controller = new AbortController();
    downloadControllersRef.current.set(key, controller);
    setDownloadingAudios(prev => ({ ...prev, [key]: { percent: null } }));

    try {
      await downloadSheetAudio(sheet, {
        onProgress: ({ percent }) => {
          if (downloadControllersRef.current.get(key) !== controller) return;
          setDownloadingAudios(prev => (prev[key] ? { ...prev, [key]: { percent } } : prev));
        },
        signal: controller.signal
      });
      showToast?.('Download do áudio iniciado!');
    } catch (caught) {
      if (caught?.name === 'AbortError') return;
      showToast?.(caught?.message || 'Não foi possível baixar o áudio', 'error');
    } finally {
      if (downloadControllersRef.current.get(key) === controller) {
        downloadControllersRef.current.delete(key);
        setDownloadingAudios(prev => {
          if (!prev[key]) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    }
  }, [showToast]);

  // Sincroniza categoria da URL com o estado
  useEffect(() => {
    if (categoryFromUrl) {
      // Busca categoria pelo ID (O(1) via Map)
      const cat = categoriesMap.get(categoryFromUrl);
      if (cat) {
        setSelectedCategory(cat.id);
        setSelectedComposer(null);
      }
    }
  }, [categoryFromUrl, categoriesMap, setSelectedCategory, setSelectedComposer]);

  // Abre modal da partitura se vier ID na URL
  useEffect(() => {
    if (sheetIdFromUrl && sheets.length > 0) {
      const sheet = sheets.find(s => s.id === parseInt(sheetIdFromUrl) || s.id === sheetIdFromUrl);
      if (sheet) {
        setSelectedSheet(sheet);
      }
    }
  }, [sheetIdFromUrl, sheets, setSelectedSheet]);

  const filteredSheets = useMemo(() => {
    let result = sheets;
    if (selectedCategory) {
      result = result.filter(s => s.category === selectedCategory);
    }
    if (selectedComposer) {
      result = result.filter(s => s.composer === selectedComposer);
    }
    return result;
  }, [sheets, selectedCategory, selectedComposer]);

  const currentCategory = categoriesMap.get(selectedCategory);

  // Memoiza contagem por categoria (evita O(n) a cada render)
  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const sheet of sheets) {
      const catId = sheet.category;
      counts.set(catId, (counts.get(catId) || 0) + 1);
    }
    return counts;
  }, [sheets]);

  const getCategoryCount = useCallback((categoryId) => {
    return categoryCounts.get(categoryId) || 0;
  }, [categoryCounts]);

  const handleBack = () => {
    if (selectedComposer) {
      setSelectedComposer(null);
      navigate('/compositores');
    } else if (selectedCategory) {
      setSelectedCategory(null);
      navigate('/generos');
    }
  };

  const handleCategoryClick = (catId) => {
    setSelectedCategory(catId);
    setSelectedComposer(null);
    navigate(`/acervo/${catId}`);
  };

  // Callback estável para toggle
  const handleToggleFavorite = useCallback((id) => {
    toggleFavorite(id);
  }, [toggleFavorite]);

  const getTitle = () => {
    if (selectedComposer) return selectedComposer;
    if (currentCategory) return currentCategory.name;
    return "Acervo";
  };

  const getSubtitle = () => {
    if (selectedComposer || selectedCategory) return `${filteredSheets.length} partituras`;
    return audioTab ? `${audioSheets.length} ${audioSheets.length === 1 ? 'música' : 'músicas'} com áudio ou link` : "Todas as categorias";
  };

  return (
    <div>
      <Header
        title={getTitle()}
        subtitle={getSubtitle()}
        showBack={!!(selectedCategory || selectedComposer)}
        onBack={handleBack}
        actions={user?.isAdmin ? (
          <IconButton icon={Icons.Plus} primary onClick={() => navigate('/admin/partituras')} />
        ) : null}
      />

      {!selectedCategory && !selectedComposer && (
        <div role="tablist" aria-label="Seções do acervo" className="library-tabs">
          <button type="button" role="tab" aria-selected={!audioTab} onClick={() => setAudioTab(false)} className="library-tab">Partituras</button>
          <button type="button" role="tab" aria-selected={audioTab} onClick={() => setAudioTab(true)} className="library-tab">Áudios das músicas</button>
        </div>
      )}

      {!selectedCategory && !selectedComposer && audioTab ? (
        <div className="library-audio-panel" role="tabpanel" aria-label="Áudios das músicas">
          <label htmlFor="audio-sheet-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)' }}>Buscar música ou compositor</label>
          <input
            id="audio-sheet-search"
            type="search"
            value={audioQuery}
            onChange={event => setAudioQuery(event.target.value)}
            placeholder="Buscar música ou compositor"
            className="library-audio-search"
          />
          {audioSheets.length === 0 ? <EmptyState icon={Icons.Folder} title="Nenhuma música com áudio encontrada" /> : (
            <div className="library-audio-list">
              {audioSheets.map(sheet => {
                const downloadState = downloadingAudios[String(sheet.id)];
                const isDownloading = Boolean(downloadState);
                const audioMeta = sheet.hasAudio && (sheet.audioName || sheet.audioMime || sheet.audioSize)
                  ? formatAudioMeta(sheet)
                  : '';
                const subtitle = [sheet.composer, audioMeta].filter(Boolean).join(' · ');

                return (
                  <div key={sheet.id} className="library-audio-item">
                    <button
                      type="button"
                      onClick={() => setSelectedSheet(sheet)}
                      aria-label={`Abrir partitura ${sheet.title}`}
                      className="library-audio-open"
                    >
                      <span aria-hidden="true" className="library-audio-badge">♫</span>
                      <span className="library-audio-info">
                        <strong className="library-audio-title">{sheet.title}</strong>
                        {subtitle && <small className="library-audio-meta">{subtitle}</small>}
                      </span>
                    </button>
                    {sheet.hasAudio ? (
                      <button
                        type="button"
                        onClick={() => handleDownloadAudio(sheet)}
                        disabled={isDownloading}
                        aria-label={`Baixar áudio de ${sheet.title}`}
                        aria-busy={isDownloading}
                        title={`Baixar áudio de ${sheet.title}`}
                        className="library-audio-download"
                      >
                        {isDownloading
                          ? <LoaderCircle size={15} className="library-audio-spinner" />
                          : <Download size={15} strokeWidth={2} />}
                        <span>
                          {isDownloading
                            ? (downloadState.percent != null && downloadState.percent < 100 ? `${downloadState.percent}%` : 'Baixando…')
                            : 'Baixar'}
                        </span>
                      </button>
                    ) : (
                      <span className="library-audio-youtube-tag">Link YouTube</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : !selectedCategory && !selectedComposer ? (
        <div style={{ padding: '0 20px' }}>
          <div className="categories-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '12px',
            width: '100%'
          }}>
            {categories.map((cat, i) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                count={getCategoryCount(cat.id)}
                index={i}
                onClick={() => handleCategoryClick(cat.id)}
              />
            ))}
          </div>
        </div>
      ) : filteredSheets.length === 0 ? (
        <EmptyState icon={Icons.Folder} title="Nenhuma partitura encontrada" />
      ) : (
        <div className="files-grid" style={{
          padding: '0 20px',
          contentVisibility: 'auto',
          containIntrinsicSize: '0 2000px'
        }}>
          {filteredSheets.map(sheet => (
            <FileCard
              key={sheet.id}
              sheet={sheet}
              category={currentCategory}
              isFavorite={favoritesSet.has(sheet.id)} // O(1) lookup
              onToggleFavorite={() => handleToggleFavorite(sheet.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default LibraryScreen;
