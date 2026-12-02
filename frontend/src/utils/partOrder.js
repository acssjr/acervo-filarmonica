// ===== BAND SCORE PART ORDERING =====
// Ordenação tradicional de banda filarmônica para impressão e montagem de PDF único:
// Regência -> Madeiras (agudo -> grave) -> Metais (agudo -> grave) -> Percussão -> Outros

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export const PRINT_FAMILIES = [
  { key: 'regencia', label: 'Regência', order: 0 },
  { key: 'madeiras', label: 'Madeiras', order: 1 },
  { key: 'metais', label: 'Metais', order: 2 },
  { key: 'percussao', label: 'Percussão', order: 3 },
  { key: 'outros', label: 'Outros', order: 4 }
];

const FAMILY_META = Object.fromEntries(PRINT_FAMILIES.map((family) => [family.key, family]));

// Regras em ordem estrita de partitura tradicional de banda.
// Regras mais específicas (ex.: Sax Barítono, Requinta, Bombardino C/Bb) vêm antes das genéricas.
const INSTRUMENT_SLOTS = [
  { slot: 0, family: 'regencia', patterns: [/\b(grade|maestro|regente|regencia|conductor|full\s*score|score|partitura\s*geral)\b/] },
  { slot: 1, family: 'madeiras', patterns: [/\b(flautim|piccolo)\b/] },
  { slot: 2, family: 'madeiras', patterns: [/\b(flauta|flute)\b/] },
  { slot: 3, family: 'madeiras', patterns: [/\boboe\b/] },
  { slot: 4, family: 'madeiras', patterns: [/\brequinta\b/, /\bclarinet[ae]?\s*eb\b/] },
  { slot: 5, family: 'madeiras', patterns: [/\b(clarinete|clarineta|clarinet|requinta)\b/] },
  { slot: 6, family: 'madeiras', patterns: [/\b(fagote|bassoon)\b/] },
  { slot: 7, family: 'madeiras', patterns: [/\b(saxofone|saxophone|sax)\s*soprano\b/, /\bsoprano\s*sax\b/] },
  { slot: 8, family: 'madeiras', patterns: [/\b(saxofone|saxophone|sax)\s*alto\b/, /\balto\s*sax\b/] },
  { slot: 9, family: 'madeiras', patterns: [/\b(saxofone|saxophone|sax)\s*tenor\b/, /\btenor\s*sax\b/] },
  { slot: 10, family: 'madeiras', patterns: [/\b(saxofone|saxophone|sax)\s*baritono\b/, /\bbaritone\s*sax\b/] },
  { slot: 11, family: 'madeiras', patterns: [/\b(saxofone|saxophone|sax)\b/] },
  { slot: 12, family: 'metais', patterns: [/\b(trompete|trumpet|cornet|cornetim|flugelhorn|fluegelhorn)\b/] },
  { slot: 13, family: 'metais', patterns: [/\b(trompa|horn)\s*f\b/] },
  { slot: 14, family: 'metais', patterns: [/\b(trompa|horn)\b/] },
  { slot: 15, family: 'metais', patterns: [/\b(baritono|baritone)\b/] },
  { slot: 16, family: 'metais', patterns: [/\btrombone\b/] },
  // Bombardino C (incluindo Bombardino sem tonalidade) precede Bombardino Bb
  {
    slot: 17,
    family: 'metais',
    patterns: [
      /\b(bombardino|euphonium|eufonio)\s*(c|do|bc)(?=\s|\d|$)/,
      /\b(bombardino|euphonium|eufonio)(?!\s*(bb|sib|si\s*b|eb|tc)(?=\s|\d|$))(?:\s*\d|$)/
    ]
  },
  { slot: 18, family: 'metais', patterns: [/\b(bombardino|euphonium|eufonio)\b/] },
  { slot: 19, family: 'metais', patterns: [/\b(baixo|tuba|contrabaixo|sousafone)\s*eb\b/] },
  { slot: 20, family: 'metais', patterns: [/\b(baixo|tuba|contrabaixo|sousafone|bass)\b/] },
  { slot: 21, family: 'percussao', patterns: [/\b(timpano|timpani)\b/] },
  { slot: 22, family: 'percussao', patterns: [/\b(caixa|snare|tarol)\b/] },
  { slot: 23, family: 'percussao', patterns: [/\b(bombo|bumbo|bass\s*drum)\b/] },
  { slot: 24, family: 'percussao', patterns: [/\b(pratos?|cymbals?)\b/] },
  { slot: 25, family: 'percussao', patterns: [/\b(percussao|percussion|bateria|drums?|lira|xilofone|glockenspiel|pandeiro|triangulo)\b/] }
];

export const normalizeForBandOrder = (instrumento = '') =>
  String(instrumento)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/b♭/g, 'bb')
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const getInstrumentOrderInfo = (instrumento = '') => {
  const normalized = normalizeForBandOrder(instrumento);
  for (const entry of INSTRUMENT_SLOTS) {
    if (entry.patterns.some((pattern) => pattern.test(normalized))) {
      return {
        slot: entry.slot,
        family: FAMILY_META[entry.family]
      };
    }
  }
  return {
    slot: 99,
    family: FAMILY_META.outros
  };
};

export const getInstrumentFamily = (instrumento = '') =>
  getInstrumentOrderInfo(instrumento).family;

/**
 * Ordena um array de partes ({ id, instrumento, ... }) na ordem tradicional de banda.
 * Não muta o array original.
 */
export const sortPartesInBandOrder = (partes = []) => {
  if (!Array.isArray(partes) || partes.length === 0) return [];
  return [...partes].sort((a, b) => {
    const infoA = getInstrumentOrderInfo(a?.instrumento);
    const infoB = getInstrumentOrderInfo(b?.instrumento);
    if (infoA.slot !== infoB.slot) {
      return infoA.slot - infoB.slot;
    }
    const nameDiff = collator.compare(a?.instrumento || '', b?.instrumento || '');
    if (nameDiff !== 0) return nameDiff;
    return Number(a?.id ?? 0) - Number(b?.id ?? 0);
  });
};

/**
 * Agrupa partes já ordenadas (ou ordena automaticamente) por família instrumental,
 * anexando a posição sequencial (bandIndex: 1..N).
 */
export const groupPartesByFamily = (partes = []) => {
  const ordered = sortPartesInBandOrder(partes);
  const buckets = new Map();

  ordered.forEach((parte, index) => {
    const family = getInstrumentFamily(parte?.instrumento);
    if (!buckets.has(family.key)) {
      buckets.set(family.key, {
        key: family.key,
        label: family.label,
        order: family.order,
        partes: []
      });
    }
    buckets.get(family.key).partes.push({
      ...parte,
      bandIndex: index + 1
    });
  });

  return Array.from(buckets.values()).sort((a, b) => a.order - b.order);
};
