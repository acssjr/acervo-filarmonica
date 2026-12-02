import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Cloud,
  Database,
  FileMusic,
  FolderOpen,
  HardDrive,
  Headphones,
  Layers,
  Lock,
  Radio,
  Share2,
  ShieldCheck,
  Video
} from 'lucide-react';
import { API_BASE_URL } from '@constants/api';
import './InstitutionalScreen.css';

const HISTORICAL_COMPOSERS = [
  {
    name: 'Estevam Moura',
    role: 'Mestre compositor de dobrados e marchas do repertório histórico baiano.',
    photo: '/assets/images/compositores/estevam-moura.webp'
  },
  {
    name: 'Tertuliano Santos',
    role: 'Autor de peças tradicionais preservadas em grade e partes individuais.',
    photo: '/assets/images/compositores/tertuliano-santos.webp'
  },
  {
    name: 'Amando Nobre',
    role: 'Obras de concerto e dobrados em estudo constante pela banda.',
    photo: '/assets/images/compositores/amando-nobre.webp'
  },
  {
    name: 'Heráclio Guerreiro',
    role: 'Legado musical mantido vivo em cada geração de músicos da 25.',
    photo: '/assets/images/compositores/heraclio-guerreiro.webp'
  }
];

const PARSER_SCENARIOS = [
  {
    id: 'pasta',
    label: 'Pasta única',
    path: "Senhora Sant'Anna - Marcha - Tertuliano Santos/",
    meta: '6 PDFs reconhecidos · 0 renomeações manuais',
    rows: [
      { input: 'Grade.pdf', output: 'Grade do Maestro', note: 'Regência' },
      { input: '01 - Clarinete Bb 1.pdf', output: 'Clarinete Bb 1', note: 'Prefixo removido' },
      { input: '15 III Trompete Bb.pdf', output: 'Trompete Bb 3', note: 'Romano → voz' },
      { input: 'I e II Clarinetes in Bb.pdf', output: 'Clarinete Bb 1 e 2', note: 'Parte dupla' },
      { input: 'BarÃ­tono.pdf', output: 'Barítono', note: 'UTF-8 corrigido' },
      { input: 'Bombardino.pdf', output: 'Bombardino C', note: 'Tonalidade exata' }
    ],
    footer: 'Antes de publicar, o maestro revisa cada correspondência e ajusta qualquer metadado sem renomear arquivos no computador.'
  },
  {
    id: 'lote',
    label: 'Importação em lote',
    path: 'Repertório / Dobrados · Marchas · Hinos/',
    meta: 'Subpastas → obras independentes',
    rows: [
      { input: 'Dobrados / Dois Corações - Estevam Moura/', output: 'Dois Corações · Dobrados', note: 'Pasta pai → gênero' },
      { input: 'Marchas / Senhora Sant\'Anna - Tertuliano/', output: 'Senhora Sant\'Anna · Marchas', note: 'Metadados extraídos' },
      { input: 'Hinos / Hino Nacional - Hino Cívico/', output: 'Hino Nacional · Hinos Cívicos', note: 'Título → categoria' },
      { input: 'Áudios / 04 - Constelação - Estevam.mp3', output: 'Constelação (áudio vinculado)', note: 'Match por título' }
    ],
    footer: 'Dezenas de obras e áudios de estudo são preparados em um único envio com detecção prévia de duplicatas.'
  },
  {
    id: 'r2',
    label: 'Integridade R2',
    path: 'Repertório Ativo → Pacote por Instrumento',
    meta: 'Verificação dupla D1 + Cloudflare R2',
    rows: [
      { input: 'Solicitação: Bombardino Bb', output: 'Apenas partes Bombardino Bb', note: 'Nunca troca por C' },
      { input: 'Solicitação: Bombardino C', output: 'Bombardino C + Euphonium', note: 'Convenção oficial' },
      { input: 'Conferência no bucket R2', output: 'Checa existência real de cada PDF', note: 'Zero link quebrado' },
      { input: 'Obra sem parte cadastrada', output: 'Lista ausências antes de gerar', note: 'Confirmação explícita' }
    ],
    footer: 'Nenhuma tonalidade substitui outra silenciosamente, e todo pacote de repertório valida os PDFs reais no armazenamento.'
  }
];

const FALLBACK_CATEGORIES = [
  { id: 'dobrados', nome: 'Dobrados', descricao: 'Marchas militares brasileiras' },
  { id: 'marchas', nome: 'Marchas', descricao: 'Marchas tradicionais' },
  { id: 'marchas-funebres', nome: 'Marchas Fúnebres', descricao: 'Repertório solene' },
  { id: 'marchas-religiosas', nome: 'Marchas Religiosas', descricao: 'Processionais e festas' },
  { id: 'fantasias', nome: 'Fantasias', descricao: 'Fantasias e suítes' },
  { id: 'polacas', nome: 'Polacas', descricao: 'Polacas e polonaises' },
  { id: 'boleros', nome: 'Boleros', descricao: 'Boleros de concerto' },
  { id: 'valsas', nome: 'Valsas', descricao: 'Valsas clássicas e brasileiras' },
  { id: 'arranjos', nome: 'Arranjos', descricao: 'Arranjos populares e temáticos' },
  { id: 'hinos', nome: 'Hinos', descricao: 'Hinos tradicionais' },
  { id: 'hinos-civicos', nome: 'Hinos Cívicos', descricao: 'Cerimônias oficiais' },
  { id: 'hinos-religiosos', nome: 'Hinos Religiosos', descricao: 'Hinos sacros' },
  { id: 'preludios', nome: 'Prelúdios', descricao: 'Aberturas e concertos' }
];

const FALLBACK_INSTRUMENTS = [
  { id: 'flauta', nome: 'Flauta', familia: 'Madeiras' },
  { id: 'flautim', nome: 'Flautim', familia: 'Madeiras' },
  { id: 'clarinete-eb', nome: 'Clarinete Eb (Requinta)', familia: 'Madeiras' },
  { id: 'clarinete-bb', nome: 'Clarinete Bb', familia: 'Madeiras' },
  { id: 'saxofone-soprano', nome: 'Saxofone Soprano', familia: 'Madeiras' },
  { id: 'saxofone-alto', nome: 'Saxofone Alto', familia: 'Madeiras' },
  { id: 'saxofone-tenor', nome: 'Saxofone Tenor', familia: 'Madeiras' },
  { id: 'saxofone-baritono', nome: 'Saxofone Barítono', familia: 'Madeiras' },
  { id: 'trompete', nome: 'Trompete', familia: 'Metais' },
  { id: 'trompa', nome: 'Trompa', familia: 'Metais' },
  { id: 'trombone', nome: 'Trombone', familia: 'Metais' },
  { id: 'bombardino', nome: 'Bombardino C', familia: 'Metais' },
  { id: 'bombardino-bb', nome: 'Bombardino Bb', familia: 'Metais' },
  { id: 'tuba-eb', nome: 'Tuba Eb', familia: 'Metais' },
  { id: 'tuba-bb', nome: 'Tuba Bb', familia: 'Metais' },
  { id: 'caixa', nome: 'Caixa', familia: 'Percussão' },
  { id: 'bombo', nome: 'Bombo', familia: 'Percussão' },
  { id: 'pratos', nome: 'Pratos', familia: 'Percussão' },
  { id: 'regente', nome: 'Regente', familia: 'Outros' }
];

const formatInteger = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('pt-BR').format(value);
};

const InstitutionalScreen = () => {
  const reducedMotion = useReducedMotion();
  const bodyRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: bodyRef,
    offset: ['start end', 'end end']
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [instruments, setInstruments] = useState(FALLBACK_INSTRUMENTS);
  const [bandGallery, setBandGallery] = useState(['/assets/images/banda/foto-banda-sao-goncalo.webp']);
  const [liveSynced, setLiveSynced] = useState(false);

  const [activeScenarioId, setActiveScenarioId] = useState('pasta');
  const [selectedFamily, setSelectedFamily] = useState('Todos');

  useEffect(() => {
    document.documentElement.classList.add('inst-route');
    return () => {
      document.documentElement.classList.remove('inst-route');
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadPublicData = async () => {
      const fetchJson = async (path) => {
        const response = await fetch(`${API_BASE_URL}${path}`, { signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      };

      const [statsRes, catsRes, instRes, bgRes] = await Promise.allSettled([
        fetchJson('/api/estatisticas'),
        fetchJson('/api/categorias'),
        fetchJson('/api/instrumentos'),
        fetchJson('/api/assets/list/backgrounds')
      ]);

      let anyLive = false;

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
        anyLive = true;
      }

      if (catsRes.status === 'fulfilled' && Array.isArray(catsRes.value) && catsRes.value.length > 0) {
        setCategories(catsRes.value);
        anyLive = true;
      }

      if (instRes.status === 'fulfilled' && Array.isArray(instRes.value) && instRes.value.length > 0) {
        setInstruments(instRes.value);
        anyLive = true;
      }

      if (bgRes.status === 'fulfilled' && Array.isArray(bgRes.value?.assets) && bgRes.value.assets.length > 0) {
        const remoteUrls = bgRes.value.assets
          .map((item) => (item.url?.startsWith('http') ? item.url : `${API_BASE_URL}${item.url}`))
          .filter(Boolean);
        const merged = Array.from(new Set(['/assets/images/banda/foto-banda-sao-goncalo.webp', ...remoteUrls])).slice(0, 3);
        setBandGallery(merged);
        anyLive = true;
      }

      if (anyLive) setLiveSynced(true);
    };

    loadPublicData();
    return () => controller.abort();
  }, []);

  const activeScenario = useMemo(
    () => PARSER_SCENARIOS.find((item) => item.id === activeScenarioId) || PARSER_SCENARIOS[0],
    [activeScenarioId]
  );

  const families = useMemo(() => {
    const unique = Array.from(new Set(instruments.map((inst) => inst.familia).filter(Boolean)));
    return ['Todos', ...unique];
  }, [instruments]);

  const filteredInstruments = useMemo(() => {
    if (selectedFamily === 'Todos') return instruments;
    return instruments.filter((inst) => inst.familia === selectedFamily);
  }, [instruments, selectedFamily]);

  const totalPartituras = stats?.total_partituras ?? stats?.partituras ?? null;
  const totalDownloads = stats?.total_downloads ?? stats?.downloads ?? null;
  const totalCategorias = categories.length || stats?.total_categorias || 13;
  const totalInstrumentos = instruments.length || 28;

  return (
    <div className="inst-page">
      {/* ===== PRIMEIRA DOBRA (HERO) ===== */}
      <section className="inst-hero" aria-label="Apresentação do Acervo Digital">
        <aside className="inst-spine-rail" aria-hidden="true">
          <span className="inst-spine-line-top" />
          <span className="inst-spine-year inst-spine-year--start">1868</span>
          <span className="inst-spine-line-mid-upper" />
          <span className="inst-spine-diamond" />
          <span className="inst-spine-line-mid-lower" />
          <span className="inst-spine-year inst-spine-year--end">2026</span>
          <span className="inst-spine-line-bottom" />
          <span className="inst-spine-border" />
        </aside>

        <header>
          <Link to="/sobre" className="inst-brand-crest" aria-label="Sociedade Filarmônica 25 de Março">
            <img
              src="/assets/plates/brand-crest.png"
              alt="Brasão da Sociedade Filarmônica 25 de Março"
              width="512"
              height="512"
            />
          </Link>

          <Link to="/sobre" className="inst-brand-wordmark">
            <span className="inst-brand-title">S.F. 25 de Março</span>
            <span className="inst-brand-sub">Acervo Digital</span>
          </Link>

          <nav className="inst-nav-links" aria-label="Navegação institucional">
            <a href="#sistema" className="inst-nav-link">O Sistema</a>
            <a href="#engenharia" className="inst-nav-link">Engenharia</a>
            <a href="#compositores" className="inst-nav-link">Compositores</a>
            <a href="#historia" className="inst-nav-link">158 Anos</a>
          </nav>

          <Link to="/login" className="inst-nav-cta">
            Acessar o Acervo
          </Link>
        </header>

        <div className="inst-mobile-spine-bar" aria-hidden="true">
          <span>1868</span>
          <span className="inst-mobile-spine-rule" />
          <span className="inst-mobile-spine-diamond" />
          <span className="inst-mobile-spine-rule" />
          <span>2026</span>
        </div>

        <h1 className="inst-hero-headline">
          Do papel de<br />
          1868 à estante<br />
          digital de 2026.
        </h1>

        <p className="inst-hero-subtitle">
          O Acervo Digital da Sociedade Filarmônica 25 de Março une 158 anos de tradição em Feira de Santana a uma arquitetura moderna em Cloudflare Edge, áudio integrado e acesso instantâneo por instrumento.
        </p>

        <Link to="/login" className="inst-hero-cta-primary">
          <span>Entrar no Acervo</span>
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </Link>

        <a href="#engenharia" className="inst-hero-cta-secondary">
          Ver arquitetura técnica
        </a>

        <div className="inst-hero-desktop-peek" aria-hidden="true">
          <img
            src="/assets/plates/hero-desktop-peek.png"
            alt="Interface desktop do Acervo Digital"
            width="1024"
            height="640"
          />
        </div>

        <div className="inst-hero-band-photo">
          <img
            src="/assets/plates/hero-band-photo.png"
            alt="Músicos da Sociedade Filarmônica 25 de Março em desfile em São Gonçalo"
            width="1600"
            height="1067"
          />
        </div>

        <div className="inst-hero-iphone-stage">
          <img
            src="/assets/plates/hero-iphone-stage.png"
            alt="Acervo Digital da Filarmônica 25 de Março aberto em um iPhone 16 Pro"
            width="825"
            height="1614"
          />
        </div>

        <div className="inst-hero-facts-bar" aria-label="Marcos do projeto">
          <span>158 anos · Fundação 1868</span>
          <span className="inst-fact-sep" aria-hidden="true" />
          <span>27+ instrumentos · Madeiras, Metais e Percussão</span>
          <span className="inst-fact-sep" aria-hidden="true" />
          <span>v3.2.0 · PWA Web &amp; Mobile</span>
        </div>
      </section>

      {/* ===== CORPO CONTÍNUO COM EIXO VERTICAL DOURADO ===== */}
      <main className="inst-body" ref={bodyRef}>
        <div className="inst-body-spine" aria-hidden="true">
          <span className="inst-body-spine-border" />
          <span className="inst-body-spine-track" />
          <motion.span
            className="inst-body-spine-progress"
            style={{ scaleY: reducedMotion ? 1 : spineScaleY }}
          />
        </div>

        {/* TELEMETRIA REAL DA API DE PRODUÇÃO */}
        <section className="inst-section inst-section--tight" aria-label="Indicadores reais do acervo em produção">
          <div className="inst-spine-node inst-spine-node--tight" aria-hidden="true">
            <span className="inst-spine-node-diamond" />
          </div>

          <div className="inst-section-inner">
            <div className="inst-telemetry-head">
              <span className="inst-telemetry-caption">
                Operação real em acervo.filarmonica25demarco.com
              </span>
              <span className="inst-live-indicator">
                <span className="inst-live-dot" aria-hidden="true" />
                {liveSynced ? 'Dados consultados ao vivo na API' : 'Catálogo institucional v3.2.0'}
              </span>
            </div>

            <div className="inst-telemetry-grid">
              <div className="inst-telemetry-cell">
                <span className="inst-telemetry-value">
                  {totalPartituras !== null ? formatInteger(totalPartituras) : '1868'}
                </span>
                <span className="inst-telemetry-label">
                  {totalPartituras !== null ? 'Partituras ativas catalogadas' : 'Ano de fundação da 25 de Março'}
                </span>
                <span className="inst-telemetry-sub">Dobrados, marchas, arranjos e hinos</span>
              </div>

              <div className="inst-telemetry-cell">
                <span className="inst-telemetry-value">
                  {totalDownloads !== null ? formatInteger(totalDownloads) : '158'}
                </span>
                <span className="inst-telemetry-label">
                  {totalDownloads !== null ? 'Downloads de partes pelos músicos' : 'Anos de música em Feira de Santana'}
                </span>
                <span className="inst-telemetry-sub">PDFs servidos direto pelo Cloudflare R2</span>
              </div>

              <div className="inst-telemetry-cell">
                <span className="inst-telemetry-value">{formatInteger(totalCategorias)}</span>
                <span className="inst-telemetry-label">Gêneros musicais organizados</span>
                <span className="inst-telemetry-sub">Busca tolerante a grafias históricas</span>
              </div>

              <div className="inst-telemetry-cell">
                <span className="inst-telemetry-value">{formatInteger(totalInstrumentos)}</span>
                <span className="inst-telemetry-label">Instrumentos e tonalidades</span>
                <span className="inst-telemetry-sub">Madeiras, Metais, Percussão e Regência</span>
              </div>
            </div>
          </div>
        </section>

        {/* CAPÍTULO 1: O SISTEMA PARA O MÚSICO */}
        <section id="sistema" className="inst-section inst-section--wine" aria-labelledby="heading-sistema">
          <div className="inst-spine-node" aria-hidden="true">
            <span className="inst-spine-node-diamond" />
            <span className="inst-spine-node-label">Músicos</span>
          </div>

          <div className="inst-section-inner">
            <h2 id="heading-sistema" className="inst-heading">
              Cada músico com a própria parte, o áudio e o ensaio no bolso.
            </h2>
            <p className="inst-lead">
              Desenhado para a rotina real antes do ensaio e da apresentação na rua: basta abrir no celular para estudar a parte exata do seu instrumento, ouvir a referência sonora e assistir às gravações recentes da banda.
            </p>

            <div className="inst-split-feature">
              <div className="inst-hardware-frame">
                <img
                  src="/assets/plates/mockup-iphone-rehearsal.png"
                  alt="Dois iPhones exibindo a tela inicial do Acervo Digital e o player de áudio com download por instrumento e gravação de ensaio"
                  width="1376"
                  height="768"
                  loading="lazy"
                />
                <div className="inst-hardware-caption">
                  <span>Experiência móvel com navegação Liquid Glass e estudo integrado</span>
                  <span className="inst-hardware-tag">PWA · iOS &amp; Android</span>
                </div>
              </div>

              <div className="inst-spec-list">
                <div className="inst-spec-item">
                  <div className="inst-spec-icon" aria-hidden="true">
                    <FileMusic size={18} strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3 className="inst-spec-title">Download direto no seu instrumento</h3>
                    <p className="inst-spec-desc">
                      O app prioriza o naipe cadastrado do músico em um toque e permite consultar outras partes sem jamais trocar tonalidades como Bombardino C e Bombardino Bb.
                    </p>
                  </div>
                </div>

                <div className="inst-spec-item">
                  <div className="inst-spec-icon" aria-hidden="true">
                    <Headphones size={18} strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3 className="inst-spec-title">Player de áudio embutido na partitura</h3>
                    <p className="inst-spec-desc">
                      Prévia rápida de 30 segundos ou faixa completa com controle de velocidade e avanço de compasso para estudar em casa antes da retreta.
                    </p>
                  </div>
                </div>

                <div className="inst-spec-item">
                  <div className="inst-spec-icon" aria-hidden="true">
                    <Video size={18} strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3 className="inst-spec-title">Ensaios gravados e assiduidade</h3>
                    <p className="inst-spec-desc">
                      Aba dedicada aos registros de ensaio sincronizada com a lista de presença, links de vídeo das passagens e estatísticas pessoais de frequência.
                    </p>
                  </div>
                </div>

                <div className="inst-spec-item">
                  <div className="inst-spec-icon" aria-hidden="true">
                    <Share2 size={18} strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3 className="inst-spec-title">Links com cartão social dinâmico</h3>
                    <p className="inst-spec-desc">
                      Compartilhe uma obra ou repertório completo no WhatsApp com preview Open Graph gerado na borda e retorno direto à partitura após o login.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPÍTULO 2: ENGENHARIA & PARSER INTERATIVO */}
        <section id="engenharia" className="inst-section" aria-labelledby="heading-engenharia">
          <div className="inst-spine-node" aria-hidden="true">
            <span className="inst-spine-node-diamond" />
            <span className="inst-spine-node-label">Engenharia</span>
          </div>

          <div className="inst-section-inner">
            <h2 id="heading-engenharia" className="inst-heading">
              Arraste uma pasta. O sistema reconhece a banda inteira.
            </h2>
            <p className="inst-lead">
              Em vez de cadastrar centenas de PDFs um a um, o maestro arrasta a pasta da obra ou um lote inteiro. O analisador interpreta numerações antigas, algarismos romanos, erros de codificação e vincula áudios automaticamente.
            </p>

            <div className="inst-eng-grid">
              <div className="inst-hardware-frame">
                <img
                  src="/assets/plates/mockup-macbook-parser.png"
                  alt="MacBook Pro exibindo o painel desktop do Acervo Digital da Sociedade Filarmônica 25 de Março"
                  width="1376"
                  height="768"
                  loading="lazy"
                />
                <div className="inst-hardware-caption">
                  <span>Painel desktop para maestro, arquivista e gestão de repertórios ativos</span>
                  <span className="inst-hardware-tag">Até 2 repertórios ativos</span>
                </div>
              </div>

              <div className="inst-workbench" aria-label="Simulação ilustrativa do analisador de pastas">
                <div className="inst-workbench-notice">
                  <span>Simulação ilustrativa das regras reais do analisador</span>
                  <span className="inst-workbench-demo-tag">Exemplo ilustrativo</span>
                </div>

                <div className="inst-workbench-tabs" role="tablist" aria-label="Fluxos automatizados">
                  {PARSER_SCENARIOS.map((scenario) => {
                    const isSelected = scenario.id === activeScenario.id;
                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className="inst-tab-btn"
                        onClick={() => setActiveScenarioId(scenario.id)}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="inst-parser-tab-pill"
                            className="inst-tab-pill"
                            transition={
                              reducedMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 420, damping: 34 }
                            }
                          />
                        )}
                        <span>{scenario.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="inst-workbench-body" role="tabpanel">
                  <div className="inst-folder-header">
                    <span className="inst-folder-path">
                      <FolderOpen size={15} strokeWidth={2} aria-hidden="true" />
                      {activeScenario.path}
                    </span>
                    <span className="inst-folder-meta">{activeScenario.meta}</span>
                  </div>

                  <div className="inst-parser-rows">
                    {activeScenario.rows.map((row) => (
                      <div key={row.input} className="inst-parser-row">
                        <span className="inst-parser-input">{row.input}</span>
                        <span className="inst-parser-arrow" aria-hidden="true">
                          <ArrowRight size={14} strokeWidth={2} />
                        </span>
                        <span className="inst-parser-output">
                          <span>{row.output}</span>
                          <span className="inst-parser-note">{row.note}</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="inst-workbench-foot">{activeScenario.footer}</p>
                </div>
              </div>
            </div>

            <div className="inst-arch-block">
              <h3 className="inst-arch-subheading">Arquitetura em nuvem Cloudflare Edge</h3>

              <div className="inst-arch-pipeline">
                <div className="inst-arch-node">
                  <h4 className="inst-arch-title">
                    <span className="inst-arch-icon" aria-hidden="true">
                      <Layers size={16} strokeWidth={2} />
                    </span>
                    <span>Cloudflare Pages</span>
                  </h4>
                  <p className="inst-arch-desc">
                    Interface React 18 + Vite 7 servida na borda com prefetch de telas, PWA instalável e Pages Functions para Open Graph por obra.
                  </p>
                </div>

                <div className="inst-arch-node">
                  <h4 className="inst-arch-title">
                    <span className="inst-arch-icon" aria-hidden="true">
                      <Cloud size={16} strokeWidth={2} />
                    </span>
                    <span>Cloudflare Workers</span>
                  </h4>
                  <p className="inst-arch-desc">
                    Backend modular em arquitetura hexagonal com contrato OpenAPI versionado, tipos TypeScript gerados e health check de prontidão.
                  </p>
                </div>

                <div className="inst-arch-node">
                  <h4 className="inst-arch-title">
                    <span className="inst-arch-icon" aria-hidden="true">
                      <Database size={16} strokeWidth={2} />
                    </span>
                    <span>Cloudflare D1</span>
                  </h4>
                  <p className="inst-arch-desc">
                    SQLite distribuído para obras, partes, usuários, repertórios, presenças, auditoria administrativa e rate limit atômico.
                  </p>
                </div>

                <div className="inst-arch-node">
                  <h4 className="inst-arch-title">
                    <span className="inst-arch-icon" aria-hidden="true">
                      <HardDrive size={16} strokeWidth={2} />
                    </span>
                    <span>Cloudflare R2</span>
                  </h4>
                  <p className="inst-arch-desc">
                    Armazenamento dedicado para PDFs, áudios de estudo e acervo fotográfico, com verificação real antes de pacotes de download.
                  </p>
                </div>
              </div>

              <div className="inst-security-rail" aria-label="Camadas de segurança">
                <span className="inst-security-item">
                  <Lock size={15} strokeWidth={2} aria-hidden="true" />
                  JWT HS256 com expiração configurável (24h / 30d)
                </span>
                <span className="inst-security-item">
                  <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
                  PIN protegido em PBKDF2 com 100 mil iterações e salt individual
                </span>
                <span className="inst-security-item">
                  <Radio size={15} strokeWidth={2} aria-hidden="true" />
                  Limites independentes para login, consulta e telemetria
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CAPÍTULO 3: COMPOSITORES & CATÁLOGO VIVO */}
        <section id="compositores" className="inst-section inst-section--wine" aria-labelledby="heading-compositores">
          <div className="inst-spine-node" aria-hidden="true">
            <span className="inst-spine-node-diamond" />
            <span className="inst-spine-node-label">Patrimônio</span>
          </div>

          <div className="inst-section-inner">
            <h2 id="heading-compositores" className="inst-heading">
              Os mestres que moldaram o som da 25 de Março.
            </h2>
            <p className="inst-lead">
              Preservar partituras em nuvem é manter em circulação as obras que atravessam gerações de músicos em Feira de Santana, acessíveis em segundos por compositor, gênero ou naipe.
            </p>

            <div className="inst-composers-grid">
              {HISTORICAL_COMPOSERS.map((composer) => (
                <figure key={composer.name} className="inst-composer-figure">
                  <div className="inst-composer-photo">
                    <img
                      src={composer.photo}
                      alt={`Retrato histórico do compositor ${composer.name}`}
                      width="400"
                      height="500"
                      loading="lazy"
                    />
                  </div>
                  <figcaption>
                    <div className="inst-composer-name">{composer.name}</div>
                    <div className="inst-composer-role">{composer.role}</div>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="inst-catalog-matrix">
              <div>
                <h3 className="inst-matrix-title">Gêneros do acervo</h3>
                <p className="inst-matrix-sub">
                  Taxonomia sincronizada diretamente com o banco de dados de produção.
                </p>
                <div className="inst-genre-list">
                  {categories.map((cat) => (
                    <div key={cat.id || cat.nome} className="inst-genre-row">
                      <span className="inst-genre-name">{cat.nome}</span>
                      {cat.descricao && (
                        <span className="inst-genre-desc">{cat.descricao}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="inst-matrix-title">Instrumentação catalogada</h3>
                <p className="inst-matrix-sub">
                  Filtre por família instrumental. Bombardino C e Bombardino Bb são mantidos como partes independentes.
                </p>

                <div className="inst-family-tabs" role="group" aria-label="Filtrar instrumentos por família">
                  {families.map((family) => (
                    <button
                      key={family}
                      type="button"
                      className="inst-family-pill"
                      aria-pressed={selectedFamily === family}
                      onClick={() => setSelectedFamily(family)}
                    >
                      {family}
                    </button>
                  ))}
                </div>

                <div className="inst-instruments-wrap">
                  {filteredInstruments.map((inst) => {
                    const isBombardino = (inst.nome || '').toLowerCase().includes('bombardino');
                    return (
                      <span
                        key={inst.id || inst.nome}
                        className={`inst-instrument-chip${isBombardino ? ' inst-instrument-chip--highlight' : ''}`}
                      >
                        <span>{inst.nome}</span>
                        {selectedFamily === 'Todos' && inst.familia && (
                          <span className="inst-instrument-family-tag">{inst.familia}</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPÍTULO 4: 158 ANOS & FECHAMENTO INSTITUCIONAL */}
        <section id="historia" className="inst-section" aria-labelledby="heading-historia">
          <div className="inst-spine-node" aria-hidden="true">
            <span className="inst-spine-node-diamond" />
            <span className="inst-spine-node-label">158 Anos</span>
          </div>

          <div className="inst-section-inner">
            <div className="inst-heritage-stage">
              <div>
                <h2 id="heading-historia" className="inst-heading">
                  158 anos nas ruas da Bahia, construídos para o próximo século.
                </h2>
                <p className="inst-lead">
                  Fundada em 1868 em Feira de Santana, a Sociedade Filarmônica 25 de Março transformou seu arquivo histórico em uma plataforma digital própria — feita sob medida para sua música, seus regentes e seus músicos.
                </p>

                <div className="inst-closing-actions">
                  <Link to="/login" className="inst-btn-gold">
                    <span>Entrar no Acervo</span>
                    <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
                  </Link>
                  <a
                    href="https://wa.me/5575981234176?text=Ol%C3%A1%2C%20conheci%20a%20p%C3%A1gina%20institucional%20do%20Acervo%20Digital%20da%20Filarm%C3%B4nica%2025%20de%20Mar%C3%A7o%20e%20gostaria%20de%20conversar%20sobre%20o%20projeto."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inst-btn-wine"
                  >
                    Falar sobre o projeto
                  </a>
                </div>
              </div>

              <div className="inst-158-emblem">
                <img
                  src="/assets/images/ui/158anos.jpg"
                  alt="Selo comemorativo 158 Anos da Sociedade Filarmônica 25 de Março"
                  width="1024"
                  height="1024"
                  loading="lazy"
                />
              </div>
            </div>

            {bandGallery.length > 0 && (
              <div className="inst-gallery-strip" aria-label="Registros reais da Filarmônica 25 de Março">
                {bandGallery.map((imgUrl, index) => (
                  <figure key={imgUrl} className="inst-gallery-item">
                    <img
                      src={imgUrl}
                      alt={`Apresentação real da Sociedade Filarmônica 25 de Março (${index + 1})`}
                      loading="lazy"
                    />
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="inst-footer">
        <div className="inst-footer-inner">
          <div className="inst-footer-brand">
            <img
              src="/assets/images/ui/brasao-transparente.webp"
              alt="Brasão da Sociedade Filarmônica 25 de Março"
              className="inst-footer-crest"
              width="44"
              height="49"
            />
            <div>
              <div className="inst-footer-name">Sociedade Filarmônica 25 de Março</div>
              <div className="inst-footer-meta">
                Fundada em 1868 · Feira de Santana, Bahia · Acervo Digital v3.2.0 · Desenvolvido por Antônio Júnior
              </div>
            </div>
          </div>

          <div className="inst-footer-links">
            <Link to="/login" className="inst-footer-link">Acessar o Acervo</Link>
            <a
              href="https://github.com/acssjr/acervo-filarmonica"
              target="_blank"
              rel="noopener noreferrer"
              className="inst-footer-link"
            >
              Repositório GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default InstitutionalScreen;
