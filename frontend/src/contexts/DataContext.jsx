// ===== DATA CONTEXT =====
// Gerencia dados de partituras, categorias, instrumentos e favoritos
// Separado para evitar re-renders quando UI muda

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import Storage from '@services/storage';
import { API, USE_API } from '@services/api';
import { CATEGORIES as FALLBACK_CATEGORIES } from '@constants/categories';
import { DEFAULT_INSTRUMENTS as FALLBACK_INSTRUMENTS } from '@constants/instruments';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};

// Gera dados de exemplo para fallback
const generateSampleData = () => [
  { id: '1', title: 'Verde e Branco', composer: 'Estevam Moura', category: 'dobrados', year: 1940, downloads: 567, featured: true },
  { id: '2', title: 'Magnata', composer: 'Estevam Moura', category: 'dobrados', year: 1945, downloads: 489, featured: true },
  { id: '3', title: 'Tusca', composer: 'Estevam Moura', category: 'dobrados', year: 1942, downloads: 423, featured: false },
  { id: '4', title: 'Dois Coracoes', composer: 'Pedro Salgado', category: 'dobrados', year: 1935, downloads: 512, featured: true },
  { id: '5', title: 'Os Corujas', composer: 'Heraclio Guerreiro', category: 'dobrados', year: 1920, downloads: 298, featured: true },
];

export const DataProvider = ({ children }) => {
  // Partituras
  const [sheets, setSheets] = useState(() => Storage.get('sheets', generateSampleData()));
  const [isLoading, setIsLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);

  // Categorias - fonte única de verdade (API com fallback para constantes)
  const [categories, setCategories] = useState(() => {
    const stored = Storage.get('categories', null);
    return stored || FALLBACK_CATEGORIES;
  });

  // Instrumentos - fonte única de verdade (API com fallback para constantes)
  const [instruments, setInstruments] = useState(() => {
    const stored = Storage.get('instruments', null);
    return stored || FALLBACK_INSTRUMENTS;
  });

  // Configurações de ensaio
  const [diasEnsaio, setDiasEnsaio] = useState({ dias: [1, 3], hora: 19 });
  const [modoRecesso, setModoRecesso] = useState(false);
  const [tutoriaisAtivos, setTutoriaisAtivos] = useState(true);
  const [tutoriaisLoading, setTutoriaisLoading] = useState(true);
  const [repertorioAtivo, setRepertorioAtivo] = useState(null);

  // Favoritos - Otimizado: usa Set para lookups O(1)
  const [favoritesSet, setFavoritesSet] = useState(() => {
    const stored = Storage.get('favorites', []);
    return new Set(stored.map(String));
  });

  // Navegacao
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedComposer, setSelectedComposer] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Carrega dados da API ao iniciar
  useEffect(() => {
    const loadFromAPI = async () => {
      let tutoriaisPromise = Promise.resolve();

      if (!USE_API) {
        setTutoriaisLoading(false);
        setIsLoading(false);
        return;
      }

      try {
        const isOnline = await API.healthCheck();
        setApiOnline(isOnline);

        if (isOnline) {
          // A configuração global precisa ser consultada mesmo quando alguma
          // carga principal do acervo falhar.
          tutoriaisPromise = API.getTutoriaisAtivos().then((tutoriaisApi) => {
            if (tutoriaisApi) {
              setTutoriaisAtivos(tutoriaisApi.ativo ?? true);
            }
          });

          // Carrega dados principais em paralelo (se falhar, aborta)
          const [partituras, categoriasApi, instrumentosApi] = await Promise.all([
            API.getPartituras(),
            API.getCategorias(),
            API.getInstrumentos()
          ]);

          // Carrega configurações de ensaio de forma independente (não bloqueante)
          const [diasEnsaioRes, modoRecessoRes, repertorioAtivoRes] = await Promise.allSettled([
            API.getDiasEnsaio(),
            API.getModoRecesso(),
            API.getRepertorioAtivo()
          ]);

          const diasEnsaioApi = diasEnsaioRes.status === 'fulfilled' ? diasEnsaioRes.value : null;
          const modoRecessoApi = modoRecessoRes.status === 'fulfilled' ? modoRecessoRes.value : null;
          const repertorioAtivoApi = repertorioAtivoRes.status === 'fulfilled' ? repertorioAtivoRes.value : null;

          if (partituras && partituras.length > 0) {
            const mappedSheets = partituras.map(p => ({
              id: String(p.id),
              title: p.titulo,
              composer: p.compositor,
              arranger: p.arranjador,
              category: p.categoria_id,
              year: p.ano,
              downloads: p.downloads || 0,
              featured: p.destaque === 1,
              hasFile: !!p.arquivo_nome,
              hasAudio: !!p.has_audio,
              audioName: p.audio_name || null,
              audioMime: p.audio_mime || null,
              audioSize: p.audio_size || null,
              youtubeUrl: p.youtube_url || null,
              apiId: p.id,
              updatedAt: p.atualizado_em
            }));
            setSheets(mappedSheets);
          }

          // Atualiza categorias da API
          if (categoriasApi && categoriasApi.length > 0) {
            const mappedCategories = categoriasApi.map(c => ({
              id: c.id,
              name: c.nome
            }));
            setCategories(mappedCategories);
          }

          // Atualiza instrumentos da API
          if (instrumentosApi && instrumentosApi.length > 0) {
            const mappedInstruments = instrumentosApi.map(i => ({
              id: i.id,
              nome: i.nome
            }));
            setInstruments(mappedInstruments);
          }

          // Atualiza configurações de ensaio
          if (diasEnsaioApi) {
            setDiasEnsaio({ dias: diasEnsaioApi.dias || [1, 3], hora: diasEnsaioApi.hora ?? 19 });
          }
          if (modoRecessoApi) {
            setModoRecesso(modoRecessoApi.ativo ?? false);
          }
          if (repertorioAtivoApi) {
            setRepertorioAtivo(repertorioAtivoApi);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar da API:', error);
      } finally {
        await tutoriaisPromise;
        setTutoriaisLoading(false);
        setIsLoading(false);
      }
    };

    loadFromAPI();
  }, []);

  // Persiste dados em lote para reduzir operações de storage
  useEffect(() => {
    Storage.set('sheets', sheets);
  }, [sheets]);

  useEffect(() => {
    // Converte Set para array antes de salvar
    Storage.set('favorites', Array.from(favoritesSet));
  }, [favoritesSet]);

  useEffect(() => {
    Storage.set('categories', categories);
  }, [categories]);

  useEffect(() => {
    Storage.set('instruments', instruments);
  }, [instruments]);

  // Helper: cria map de categorias para lookup O(1)
  const categoriesMap = useMemo(() => {
    return new Map(categories.map(cat => [cat.id, cat]));
  }, [categories]);

  const instrumentNames = useMemo(() => instruments.map(i => i.nome), [instruments]);

  // Helper: converte Set para array para compatibilidade (memoizado)
  const favorites = useMemo(() => Array.from(favoritesSet), [favoritesSet]);

  // Carrega favoritos do usuario apos login
  const loadUserFavorites = useCallback(async () => {
    const token = Storage.get('authToken', null);
    if (!USE_API || !token) return;

    try {
      const favoritosIds = await API.getFavoritosIds();
      if (favoritosIds && Array.isArray(favoritosIds)) {
        const newSet = new Set(favoritosIds.map(id => String(id)));
        setFavoritesSet(newSet);
      }
    } catch {
      // Silencioso - favoritos nao sao criticos
    }
  }, []);

  // Otimizado: usa Set para O(1) lookups
  const toggleFavorite = useCallback(async (id) => {
    const token = Storage.get('authToken', null);
    const idStr = String(id);

    const wasFavorito = favoritesSet.has(idStr);

    // Atualiza Set imediatamente (UI otimista)
    setFavoritesSet(prev => {
      const newSet = new Set(prev);
      if (wasFavorito) {
        newSet.delete(idStr);
      } else {
        newSet.add(idStr);
      }
      return newSet;
    });

    // Fire and forget - API sync em background
    if (USE_API && token) {
      const apiCall = wasFavorito ? API.removeFavorito(id) : API.addFavorito(id);
      apiCall.catch(error => {
        // Rollback inteligente
        setFavoritesSet(prev => {
          const isCurrentlyFavorito = prev.has(idStr);
          // Só reverte se estado atual é o esperado
          if (isCurrentlyFavorito !== wasFavorito) {
            const newSet = new Set(prev);
            if (wasFavorito) newSet.add(idStr);
            else newSet.delete(idStr);
            return newSet;
          }
          return prev;
        });
        console.error('Erro ao sincronizar favorito:', error);
      });
    }
  }, [favoritesSet]); // Agora depende do Set

  const isFavorite = useCallback((id) => {
    return favoritesSet.has(String(id));
  }, [favoritesSet]);

  const addSheet = useCallback((sheet) => {
    setSheets(prev => [...prev, sheet]);
  }, []);

  return (
    <DataContext.Provider value={{
      sheets,
      setSheets,
      addSheet,
      favorites,
      favoritesSet,
      setFavoritesSet,
      isFavorite,
      toggleFavorite,
      loadUserFavorites,
      categories,
      categoriesMap,
      instruments,
      instrumentNames,
      activeTab,
      setActiveTab,
      selectedCategory,
      setSelectedCategory,
      selectedComposer,
      setSelectedComposer,
      searchQuery,
      setSearchQuery,
      isLoading,
      apiOnline,
      diasEnsaio,
      setDiasEnsaio,
      modoRecesso,
      setModoRecesso,
      tutoriaisAtivos,
      setTutoriaisAtivos,
      tutoriaisLoading,
      repertorioAtivo,
      setRepertorioAtivo
    }}>
      {children}
    </DataContext.Provider>
  );
};

export default DataContext;
