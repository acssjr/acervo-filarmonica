import { describe, expect, test } from '@jest/globals';
import {
  getInstrumentFamily,
  groupPartesByFamily,
  sortPartesInBandOrder
} from './partOrder';

describe('partOrder', () => {
  test('ordena uma banda completa na sequência tradicional com numeração natural', () => {
    const embaralhadas = [
      { id: 1, instrumento: 'Pratos' },
      { id: 2, instrumento: 'Clarinete Bb 10' },
      { id: 3, instrumento: 'Bombardino Bb' },
      { id: 4, instrumento: 'Trompete Bb 2' },
      { id: 5, instrumento: 'Grade' },
      { id: 6, instrumento: 'Sax Barítono' },
      { id: 7, instrumento: 'Caixa' },
      { id: 8, instrumento: 'Clarinete Bb 2' },
      { id: 9, instrumento: 'Bombardino C' },
      { id: 10, instrumento: 'Flauta' },
      { id: 11, instrumento: 'Clarinete Eb' },
      { id: 12, instrumento: 'Trompete Bb 1' },
      { id: 13, instrumento: 'Flautim' },
      { id: 14, instrumento: 'Clarinete Bb 1' },
      { id: 15, instrumento: 'Baixo Bb' },
      { id: 16, instrumento: 'Baixo Eb' },
      { id: 17, instrumento: 'Trombone 1' },
      { id: 18, instrumento: 'Sax Alto 1' },
      { id: 19, instrumento: 'Bombo' },
      { id: 20, instrumento: 'Trompa F 1' },
      { id: 21, instrumento: 'Trompa Eb 1' }
    ];

    const ordenadas = sortPartesInBandOrder(embaralhadas);

    expect(ordenadas.map((p) => p.instrumento)).toEqual([
      'Grade',
      'Flautim',
      'Flauta',
      'Clarinete Eb',
      'Clarinete Bb 1',
      'Clarinete Bb 2',
      'Clarinete Bb 10',
      'Sax Alto 1',
      'Sax Barítono',
      'Trompete Bb 1',
      'Trompete Bb 2',
      'Trompa F 1',
      'Trompa Eb 1',
      'Trombone 1',
      'Bombardino C',
      'Bombardino Bb',
      'Baixo Eb',
      'Baixo Bb',
      'Caixa',
      'Bombo',
      'Pratos'
    ]);
  });

  test('mantém Bombardino sem tonalidade junto de Bombardino C e antes de Bombardino Bb1', () => {
    const partes = [
      { id: 1, instrumento: 'Bombardino Bb1' },
      { id: 2, instrumento: 'Bombardino' }
    ];

    expect(sortPartesInBandOrder(partes).map((p) => p.instrumento)).toEqual([
      'Bombardino',
      'Bombardino Bb1'
    ]);
  });

  test('agrupa por família com índice sequencial (bandIndex)', () => {
    const grupos = groupPartesByFamily([
      { id: 10, instrumento: 'Caixa' },
      { id: 11, instrumento: 'Trompete Bb 1' },
      { id: 12, instrumento: 'Grade' },
      { id: 13, instrumento: 'Flauta' }
    ]);

    expect(grupos.map((g) => g.label)).toEqual(['Regência', 'Madeiras', 'Metais', 'Percussão']);
    expect(grupos.flatMap((g) => g.partes.map((p) => [p.bandIndex, p.instrumento]))).toEqual([
      [1, 'Grade'],
      [2, 'Flauta'],
      [3, 'Trompete Bb 1'],
      [4, 'Caixa']
    ]);
  });

  test('classifica Sax Barítono em Madeiras e Barítono Bb em Metais', () => {
    expect(getInstrumentFamily('Sax Barítono').key).toBe('madeiras');
    expect(getInstrumentFamily('Barítono Bb').key).toBe('metais');
  });
});
