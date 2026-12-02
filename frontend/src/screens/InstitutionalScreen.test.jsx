import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { default: InstitutionalScreen } = await import('./InstitutionalScreen.jsx');

describe('InstitutionalScreen', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn((url) => {
      if (String(url).includes('/api/estatisticas')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            total_partituras: 92,
            total_downloads: 756,
            total_categorias: 15
          })
        });
      }
      if (String(url).includes('/api/categorias')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { id: 'dobrados', nome: 'Dobrados', descricao: 'Marchas militares brasileiras' },
            { id: 'marchas', nome: 'Marchas', descricao: 'Marchas tradicionais' }
          ])
        });
      }
      if (String(url).includes('/api/instrumentos')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([
            { id: 'flauta', nome: 'Flauta', familia: 'Madeiras' },
            { id: 'bombardino', nome: 'Bombardino C', familia: 'Metais' },
            { id: 'bombardino-bb', nome: 'Bombardino Bb', familia: 'Metais' }
          ])
        });
      }
      if (String(url).includes('/api/assets/list/backgrounds')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ assets: [] })
        });
      }
      return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  test('renderiza a página institucional com telemetria da API e links para /login', async () => {
    render(
      <MemoryRouter initialEntries={['/sobre']}>
        <InstitutionalScreen />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Do papel de/i);
    expect(screen.getAllByRole('link', { name: /Entrar no Acervo|Acessar o Acervo/i }).length).toBeGreaterThanOrEqual(2);

    await waitFor(() => {
      expect(screen.getByText('92')).toBeInTheDocument();
      expect(screen.getByText('756')).toBeInTheDocument();
    });
  });

  test('alterna os cenários do analisador de pastas e filtra instrumentos por família', async () => {
    render(
      <MemoryRouter initialEntries={['/sobre']}>
        <InstitutionalScreen />
      </MemoryRouter>
    );

    expect(screen.getByText('15 III Trompete Bb.pdf')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Integridade R2/i }));
    expect(screen.getByText('Apenas partes Bombardino Bb')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Metais' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Metais' }));
    expect(screen.getByText('Bombardino C')).toBeInTheDocument();
    expect(screen.getByText('Bombardino Bb')).toBeInTheDocument();
    expect(screen.queryByText('Flauta')).not.toBeInTheDocument();
  });
});
