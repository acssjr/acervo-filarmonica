// ===== PRINT PARTS MODAL =====
// Fluxo unificado de impressão:
// 1. Imprimir meu instrumento (ou Grade para maestro)
// 2. Selecionar partes específicas ou selecionar todas
// 3. Monta um único PDF em ordem tradicional de banda e abre impressão/visualização/download

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  Layers,
  Loader2,
  Printer,
  Search,
  User,
  X
} from 'lucide-react';
import { API_BASE_URL } from '@constants/api';
import { API } from '@services/api';
import { Storage } from '@services/storage';
import { findParteExata, findPartesCorrespondentes, getParteTrackingEventType } from '@hooks/useSheetDownload';
import { groupPartesByFamily, sortPartesInBandOrder } from '@utils/partOrder';
import {
  buildMergedPartsPdf,
  fetchPartePdfBuffer,
  savePdfBlob,
  triggerPdfPrint
} from '@utils/printPdf';
import './PrintPartsModal.css';

const normalizeSearch = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const PrintPartsModal = ({
  isOpen,
  isPreviewOpen = false,
  sheet,
  partes = [],
  userInstrument = '',
  isMaestro = false,
  onClose,
  onPreviewPdf,
  showToast,
  fetchParteBuffer
}) => {
  const [view, setView] = useState('choice'); // 'choice' | 'select' | 'building' | 'ready' | 'error'
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [progress, setProgress] = useState({ stage: 'fetching', completed: 0, total: 0, currentInstrument: '' });
  const [assembled, setAssembled] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const dialogRef = useRef(null);
  const abortRef = useRef(null);
  const assembledUrlRef = useRef(null);

  // Ordenação tradicional de banda (Regência -> Madeiras -> Metais -> Percussão -> Outros)
  const sortedPartes = useMemo(() => sortPartesInBandOrder(partes), [partes]);
  const familyGroups = useMemo(() => groupPartesByFamily(sortedPartes), [sortedPartes]);

  const targetInstrument = isMaestro ? 'Grade' : userInstrument;

  // Partes correspondentes ao instrumento do usuário (já em ordem de banda)
  const myPartes = useMemo(() => {
    if (!targetInstrument || sortedPartes.length === 0) return [];
    const exact = findParteExata(targetInstrument, sortedPartes);
    if (exact) return [exact];
    return findPartesCorrespondentes(targetInstrument, sortedPartes);
  }, [targetInstrument, sortedPartes]);

  const myParteIdSet = useMemo(() => new Set(myPartes.map((p) => p.id)), [myPartes]);

  const revokeAssembledUrl = useCallback(() => {
    if (assembledUrlRef.current) {
      URL.revokeObjectURL(assembledUrlRef.current);
      assembledUrlRef.current = null;
    }
  }, []);

  const handleClose = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    revokeAssembledUrl();
    setAssembled(null);
    onClose();
  }, [onClose, revokeAssembledUrl]);

  // Reset limpo sempre que abrir/fechar ou trocar a partitura
  useEffect(() => {
    if (!isOpen) {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      revokeAssembledUrl();
      setAssembled(null);
      setView('choice');
      setSelectedIds(new Set());
      setSearchQuery('');
      setErrorMessage('');
      return;
    }
    setView('choice');
    setSelectedIds(new Set());
    setSearchQuery('');
    setErrorMessage('');
  }, [isOpen, sheet?.id, revokeAssembledUrl]);

  // Limpeza garantida no unmount
  useEffect(() => () => {
    if (abortRef.current) abortRef.current.abort();
    revokeAssembledUrl();
  }, [revokeAssembledUrl]);

  // Focus trap + Escape (fecha apenas este modal, preservando SheetDetailModal aberto)
  useEffect(() => {
    if (!isOpen) return undefined;
    const previouslyFocused = document.activeElement;

    const focusTimer = window.setTimeout(() => {
      const firstFocusable = dialogRef.current?.querySelector('button:not(:disabled), input:not(:disabled)');
      firstFocusable?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (isPreviewOpen) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        handleClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled)')];
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, isPreviewOpen, handleClose]);

  const filteredGroups = useMemo(() => {
    const query = normalizeSearch(searchQuery);
    if (!query) return familyGroups;
    return familyGroups
      .map((group) => ({
        ...group,
        partes: group.partes.filter((parte) => normalizeSearch(parte.instrumento).includes(query))
      }))
      .filter((group) => group.partes.length > 0);
  }, [familyGroups, searchQuery]);

  // Ordem sequencial (01, 02...) entre as partes selecionadas no momento
  const selectedOrderMap = useMemo(() => {
    const map = new Map();
    let seq = 1;
    for (const parte of sortedPartes) {
      if (selectedIds.has(parte.id)) {
        map.set(parte.id, seq++);
      }
    }
    return map;
  }, [sortedPartes, selectedIds]);

  const selectedPartesOrdered = useMemo(
    () => sortedPartes.filter((parte) => selectedIds.has(parte.id)),
    [sortedPartes, selectedIds]
  );

  const allSelected = sortedPartes.length > 0 && selectedIds.size === sortedPartes.length;

  const toggleParte = (parteId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(parteId)) {
        next.delete(parteId);
      } else {
        next.add(parteId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sortedPartes.map((p) => p.id)));
    }
  };

  const toggleFamily = (group) => {
    const groupIds = group.partes.map((p) => p.id);
    const everySelected = groupIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      groupIds.forEach((id) => {
        if (everySelected) {
          next.delete(id);
        } else {
          next.add(id);
        }
      });
      return next;
    });
  };

  const defaultFetchParteBuffer = useCallback(
    (parte, signal) =>
      fetchPartePdfBuffer(parte.id, {
        apiBaseUrl: API_BASE_URL,
        token: Storage.get('authToken'),
        signal,
        viewMode: true
      }),
    []
  );

  const runAssembly = useCallback(async (partesToBuild, { autoAction = 'print' } = {}) => {
    if (!sheet || !partesToBuild || partesToBuild.length === 0) return;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    revokeAssembledUrl();
    setAssembled(null);
    setErrorMessage('');
    setProgress({
      stage: 'fetching',
      completed: 0,
      total: partesToBuild.length,
      currentInstrument: partesToBuild[0]?.instrumento || ''
    });
    setView('building');

    try {
      const result = await buildMergedPartsPdf({
        sheetTitle: sheet.title,
        partes: partesToBuild,
        totalAvailableCount: sortedPartes.length,
        fetchParteBuffer: fetchParteBuffer || defaultFetchParteBuffer,
        onProgress: (info) => {
          if (!controller.signal.aborted) {
            setProgress(info);
          }
        },
        signal: controller.signal
      });

      if (controller.signal.aborted) return;

      const blobUrl = URL.createObjectURL(result.blob);
      assembledUrlRef.current = blobUrl;

      const readyState = { ...result, blobUrl };
      setAssembled(readyState);
      setView('ready');

      // Tracking compatível com os eventos aceitos pelo Worker
      if (result.includedPartes.length === 1) {
        const onlyParte = result.includedPartes[0];
        API.trackEvent({
          tipo: getParteTrackingEventType(onlyParte, 'download'),
          origem: 'impressao_partitura',
          partitura_id: sheet.id,
          parte_id: onlyParte.id,
          metadata: { instrumento: onlyParte.instrumento, modo: autoAction === 'download' ? 'download_impressao' : 'impressao' }
        });
      } else {
        API.trackEvent({
          tipo: 'download_parte',
          origem: 'impressao_partitura',
          partitura_id: sheet.id,
          metadata: {
            modo: autoAction === 'download' ? 'download_impressao_lote' : 'impressao_lote',
            total_partes: result.includedPartes.length
          }
        });
      }

      if (autoAction === 'download') {
        savePdfBlob(result.blob, result.filename);
        showToast?.('PDF montado e download iniciado!');
      } else {
        const printResult = triggerPdfPrint(blobUrl);
        if (printResult.opened) {
          showToast?.(
            result.includedPartes.length === 1
              ? `Abrindo impressão (${result.includedPartes[0].instrumento})...`
              : `PDF montado com ${result.includedPartes.length} partes em ordem!`
          );
        } else {
          showToast?.('PDF pronto! Use os botões abaixo para imprimir ou baixar.');
        }
      }
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) {
        setView(selectedIds.size > 0 ? 'select' : 'choice');
        return;
      }
      console.error('Erro ao montar PDF para impressão:', error);
      setErrorMessage(error?.message || 'Não foi possível preparar o PDF para impressão.');
      setView('error');
      showToast?.(error?.message || 'Erro ao preparar impressão', 'error');
    }
  }, [sheet, sortedPartes.length, fetchParteBuffer, defaultFetchParteBuffer, revokeAssembledUrl, selectedIds.size, showToast]);

  const handleCancelBuild = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setView(selectedIds.size > 0 ? 'select' : 'choice');
  };

  const handlePrintMyInstrument = () => {
    if (myPartes.length === 0) return;
    setSelectedIds(new Set(myPartes.map((p) => p.id)));
    runAssembly(myPartes, { autoAction: 'print' });
  };

  const handlePrintAllDirectly = () => {
    if (sortedPartes.length === 0) return;
    setSelectedIds(new Set(sortedPartes.map((p) => p.id)));
    runAssembly(sortedPartes, { autoAction: 'print' });
  };

  const handleOpenPreview = () => {
    if (!assembled?.blob || !onPreviewPdf) return;
    const viewerBlobUrl = URL.createObjectURL(assembled.blob);
    const label = assembled.includedPartes.length === 1
      ? assembled.includedPartes[0].instrumento
      : `${assembled.includedPartes.length} partes em ordem`;
    onPreviewPdf({
      blobUrl: viewerBlobUrl,
      title: sheet?.title || 'Partitura',
      instrument: label
    });
  };

  if (!isOpen || !sheet) return null;

  const progressPercent = progress.total > 0
    ? Math.min(100, Math.round((progress.completed / progress.total) * 100))
    : 0;

  const myInstrumentDescription = myPartes.length === 0
    ? `Nenhuma parte de ${targetInstrument} cadastrada nesta obra`
    : myPartes.length === 1
      ? `Imprime direto: ${myPartes[0].instrumento}`
      : `${myPartes.length} partes em ordem: ${myPartes.map((p) => p.instrumento).join(', ')}`;

  return (
    <>
      <div
        role="presentation"
        className="print-modal-backdrop"
        onClick={handleClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="print-parts-title"
        className="print-modal-dialog"
      >
        <div className="print-modal-handle" aria-hidden="true" />

        <div className="print-modal-header">
          <div className="print-modal-header-main">
            <div className="print-modal-icon-tile" aria-hidden="true">
              <Printer size={19} strokeWidth={2.1} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 id="print-parts-title" className="print-modal-title">
                Imprimir partitura
              </h2>
              <p className="print-modal-subtitle">
                {sheet.title} · {sortedPartes.length} {sortedPartes.length === 1 ? 'parte' : 'partes'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="print-modal-close"
            onClick={handleClose}
            aria-label="Fechar opções de impressão"
          >
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        {/* ===== VIEW 1: ESCOLHA INICIAL ===== */}
        {view === 'choice' && (
          <div className="print-modal-body">
            <div className="print-choice-list">
              <button
                type="button"
                className="print-choice-card print-choice-card--primary"
                onClick={handlePrintMyInstrument}
                disabled={myPartes.length === 0}
              >
                <span className="print-choice-badge print-choice-badge--wine" aria-hidden="true">
                  <User size={19} strokeWidth={2} />
                </span>
                <span className="print-choice-copy">
                  <strong>{isMaestro ? 'Grade do Maestro' : `Meu instrumento (${targetInstrument})`}</strong>
                  <span>{myInstrumentDescription}</span>
                </span>
                <ChevronRight size={18} className="print-choice-chevron" aria-hidden="true" />
              </button>

              <button
                type="button"
                className="print-choice-card"
                onClick={() => setView('select')}
                disabled={sortedPartes.length === 0}
              >
                <span className="print-choice-badge print-choice-badge--gold" aria-hidden="true">
                  <Layers size={19} strokeWidth={2} />
                </span>
                <span className="print-choice-copy">
                  <strong>Selecionar partes</strong>
                  <span>
                    Escolha instrumentos específicos ou todas as partes para montar um único PDF em ordem
                  </span>
                </span>
                <ChevronRight size={18} className="print-choice-chevron" aria-hidden="true" />
              </button>
            </div>

            {sortedPartes.length > 1 && (
              <button
                type="button"
                className="print-quick-all-btn"
                onClick={handlePrintAllDirectly}
              >
                <Printer size={15} strokeWidth={2.1} aria-hidden="true" />
                <span>Imprimir todas as partes em ordem ({sortedPartes.length})</span>
              </button>
            )}
          </div>
        )}

        {/* ===== VIEW 2: SELEÇÃO DE PARTES EM ORDEM ===== */}
        {view === 'select' && (
          <>
            <div className="print-modal-body">
              <div className="print-select-topbar">
                <button
                  type="button"
                  className="print-back-btn"
                  onClick={() => setView('choice')}
                >
                  <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
                  <span>Voltar</span>
                </button>
                <span className="print-selection-counter">
                  <strong>{selectedIds.size}</strong> de {sortedPartes.length} selecionadas
                </span>
              </div>

              <div className="print-toolbar" role="group" aria-label="Atalhos de seleção">
                <button
                  type="button"
                  className="print-pill-btn"
                  aria-pressed={allSelected}
                  onClick={toggleSelectAll}
                >
                  {allSelected ? 'Desmarcar todas' : `Selecionar todas (${sortedPartes.length})`}
                </button>

                {selectedIds.size > 0 && !allSelected && (
                  <button
                    type="button"
                    className="print-pill-btn print-pill-btn--ghost"
                    onClick={() => setSelectedIds(new Set())}
                  >
                    Limpar
                  </button>
                )}

                {familyGroups.length > 1 && familyGroups.map((group) => {
                  const groupAllSelected = group.partes.every((p) => selectedIds.has(p.id));
                  return (
                    <button
                      key={group.key}
                      type="button"
                      className="print-pill-btn"
                      aria-pressed={groupAllSelected}
                      onClick={() => toggleFamily(group)}
                    >
                      {group.label} ({group.partes.length})
                    </button>
                  );
                })}
              </div>

              {sortedPartes.length > 10 && (
                <div className="print-search-wrap">
                  <Search size={15} className="print-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filtrar instrumento..."
                    aria-label="Filtrar instrumento na impressão"
                    className="print-search-input"
                  />
                </div>
              )}

              {filteredGroups.length === 0 ? (
                <p className="print-empty-filter">
                  Nenhum instrumento encontrado para &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                filteredGroups.map((group) => {
                  const groupAllSelected = group.partes.every((p) => selectedIds.has(p.id));
                  return (
                    <div key={group.key} className="print-family-group">
                      <div className="print-family-heading">
                        <span className="print-family-title">{group.label}</span>
                        {group.partes.length > 1 && (
                          <button
                            type="button"
                            className="print-family-toggle"
                            onClick={() => toggleFamily(group)}
                          >
                            {groupAllSelected ? 'Desmarcar naipe' : 'Marcar naipe'}
                          </button>
                        )}
                      </div>

                      <div className="print-parts-list" role="group" aria-label={`Partes de ${group.label}`}>
                        {group.partes.map((parte) => {
                          const isChecked = selectedIds.has(parte.id);
                          const isMine = myParteIdSet.has(parte.id);
                          const seqNumber = isChecked ? selectedOrderMap.get(parte.id) : parte.bandIndex;

                          return (
                            <button
                              key={parte.id}
                              type="button"
                              role="checkbox"
                              aria-checked={isChecked}
                              className={`print-part-row${isChecked ? ' print-part-row--selected' : ''}`}
                              onClick={() => toggleParte(parte.id)}
                            >
                              <span className="print-checkbox-box" aria-hidden="true">
                                {isChecked && <Check size={13} strokeWidth={3} />}
                              </span>
                              <span className="print-part-order" aria-hidden="true">
                                {String(seqNumber).padStart(2, '0')}
                              </span>
                              <span className="print-part-name">{parte.instrumento}</span>
                              {isMine && (
                                <span className="print-part-my-badge">
                                  {isMaestro ? 'GRADE' : 'MEU'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="print-modal-footer">
              <p className="print-footer-hint">
                {selectedIds.size === 0
                  ? 'Selecione as partes desejadas. O PDF será montado na ordem tradicional de banda.'
                  : selectedIds.size === 1
                    ? `1 parte pronta: ${selectedPartesOrdered[0]?.instrumento}`
                    : `${selectedIds.size} partes serão unidas em 1 PDF único na ordem tradicional de banda.`}
              </p>

              <div className="print-footer-actions">
                <button
                  type="button"
                  className="print-btn-secondary"
                  disabled={selectedIds.size === 0}
                  onClick={() => runAssembly(selectedPartesOrdered, { autoAction: 'download' })}
                >
                  <Download size={15} strokeWidth={2.1} aria-hidden="true" />
                  <span>Baixar PDF</span>
                </button>

                <button
                  type="button"
                  className="print-btn-primary"
                  disabled={selectedIds.size === 0}
                  onClick={() => runAssembly(selectedPartesOrdered, { autoAction: 'print' })}
                >
                  <Printer size={16} strokeWidth={2.1} aria-hidden="true" />
                  <span>
                    {selectedIds.size <= 1
                      ? 'Imprimir parte'
                      : allSelected
                        ? `Imprimir todas (${selectedIds.size})`
                        : `Imprimir (${selectedIds.size})`}
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* ===== VIEW 3: MONTANDO PDF ===== */}
        {view === 'building' && (
          <div className="print-modal-body">
            <div className="print-status-panel" role="status" aria-live="polite">
              <div className="print-status-icon" aria-hidden="true">
                <Loader2 size={24} strokeWidth={2.2} className="print-spinner" />
              </div>

              <h3 className="print-status-title">
                {progress.stage === 'merging'
                  ? 'Montando PDF único em ordem...'
                  : progress.total === 1
                    ? 'Preparando parte para impressão...'
                    : `Carregando partes (${progress.completed} de ${progress.total})`}
              </h3>

              <p className="print-status-desc">
                {progress.stage === 'merging'
                  ? 'Organizando todas as páginas na ordem tradicional de banda.'
                  : progress.currentInstrument
                    ? `Baixando ${progress.currentInstrument}`
                    : 'Buscando arquivos no acervo...'}
              </p>

              <div className="print-progress-track" aria-hidden="true">
                <div
                  className="print-progress-fill"
                  style={{ width: `${progress.stage === 'merging' ? 95 : Math.max(8, progressPercent)}%` }}
                />
              </div>

              <button
                type="button"
                className="print-text-link"
                onClick={handleCancelBuild}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* ===== VIEW 4: PDF PRONTO ===== */}
        {view === 'ready' && assembled && (
          <div className="print-modal-body">
            <div className="print-status-panel">
              <div className="print-status-icon print-status-icon--ready" aria-hidden="true">
                <CheckCircle2 size={26} strokeWidth={2.1} />
              </div>

              <h3 className="print-status-title">PDF pronto para impressão</h3>
              <p className="print-status-desc">
                {assembled.includedPartes.length}{' '}
                {assembled.includedPartes.length === 1 ? 'parte' : 'partes em ordem'}
                {assembled.pageCount ? ` · ${assembled.pageCount} ${assembled.pageCount === 1 ? 'página' : 'páginas'}` : ''}
              </p>

              {assembled.includedPartes.length > 1 && (
                <div className="print-ready-order-preview" aria-label="Ordem das partes incluídas no PDF">
                  {assembled.includedPartes
                    .map((p, idx) => `${String(idx + 1).padStart(2, '0')}. ${p.instrumento}`)
                    .join(' · ')}
                </div>
              )}

              {assembled.failedPartes.length > 0 && (
                <div className="print-warning-box" role="alert">
                  <strong>
                    {assembled.failedPartes.length}{' '}
                    {assembled.failedPartes.length === 1 ? 'parte não pôde ser incluída' : 'partes não puderam ser incluídas'}:
                  </strong>{' '}
                  {assembled.failedPartes.map((item) => item.parte.instrumento).join(', ')}.
                </div>
              )}

              <div className="print-ready-actions">
                <button
                  type="button"
                  className="print-btn-primary"
                  onClick={() => triggerPdfPrint(assembled.blobUrl)}
                >
                  <Printer size={16} strokeWidth={2.1} aria-hidden="true" />
                  <span>Imprimir PDF</span>
                </button>

                <div className="print-ready-secondary-row">
                  <button
                    type="button"
                    className="print-btn-secondary"
                    onClick={handleOpenPreview}
                    disabled={!onPreviewPdf}
                  >
                    <Eye size={15} strokeWidth={2.1} aria-hidden="true" />
                    <span>Visualizar</span>
                  </button>

                  <button
                    type="button"
                    className="print-btn-secondary"
                    onClick={() => savePdfBlob(assembled.blob, assembled.filename)}
                  >
                    <Download size={15} strokeWidth={2.1} aria-hidden="true" />
                    <span>Baixar PDF</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="print-text-link"
                onClick={() => setView('select')}
              >
                Escolher outras partes
              </button>
            </div>
          </div>
        )}

        {/* ===== VIEW 5: ERRO ===== */}
        {view === 'error' && (
          <div className="print-modal-body">
            <div className="print-status-panel" role="alert">
              <div className="print-status-icon print-status-icon--error" aria-hidden="true">
                <AlertCircle size={26} strokeWidth={2.1} />
              </div>

              <h3 className="print-status-title">Não foi possível montar o PDF</h3>
              <p className="print-status-desc">{errorMessage}</p>

              <div className="print-ready-actions">
                <button
                  type="button"
                  className="print-btn-primary"
                  onClick={() => setView(selectedIds.size > 0 ? 'select' : 'choice')}
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

PrintPartsModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  isPreviewOpen: PropTypes.bool,
  sheet: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    composer: PropTypes.string
  }),
  partes: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    instrumento: PropTypes.string.isRequired
  })),
  userInstrument: PropTypes.string,
  isMaestro: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onPreviewPdf: PropTypes.func,
  showToast: PropTypes.func,
  fetchParteBuffer: PropTypes.func
};

export default PrintPartsModal;
