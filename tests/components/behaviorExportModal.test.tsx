import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BehaviorExportModal } from '../../src/pages/admin/behavior/BehaviorExportModal';
import * as apiModule from '../../src/pages/admin/behavior/api';

describe('BehaviorExportModal', () => {
  const baseFilters: apiModule.Filters = {
    from: '2026-11-07',
    to: '2026-12-04',
    compare: true,
    source: 'organic',
    device: '',
    pageType: ''
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('displays active filter chips, toggles scope, and blocks empty section selection', () => {
    render(
      <BehaviorExportModal
        open
        onOpenChange={vi.fn()}
        filters={baseFilters}
        currentView="pages"
        currentViewLabel="Pages"
      />
    );

    expect(screen.getByText('Du 2026-11-07 au 2026-12-04')).toBeInTheDocument();
    expect(screen.getByText('Source : Recherche organique')).toBeInTheDocument();

    // Uncheck all sections -> confirm disabled + validation hint shown
    fireEvent.click(screen.getByText('Tout désélectionner'));
    expect(screen.getByRole('alert')).toHaveTextContent(/Sélectionnez au moins une section/);
    expect(screen.getByTestId('behavior-export-confirm')).toBeDisabled();

    // Switching to current_view re-enables export
    fireEvent.click(screen.getByTestId('export-scope-current'));
    expect(screen.getByTestId('behavior-export-confirm')).not.toBeDisabled();
  });

  it('shows busy state during download and renders success confirmation on completion', async () => {
    let resolveDownload!: (val: apiModule.ExportResult) => void;
    const spy = vi.spyOn(apiModule, 'downloadBehaviorExport').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveDownload = resolve;
        })
    );

    render(
      <BehaviorExportModal
        open
        onOpenChange={vi.fn()}
        filters={baseFilters}
        currentView="overview"
        currentViewLabel="Vue d’ensemble"
      />
    );

    fireEvent.click(screen.getByTestId('behavior-export-confirm'));
    expect(screen.getByTestId('behavior-export-confirm')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(/Génération du PDF et de l’Excel/)).toBeInTheDocument();

    resolveDownload({
      filename: 'yassinechouraichi-analytics-behavior_complet_2026-11-07_to_2026-12-04.zip',
      sizeBytes: 48200
    });

    await waitFor(() => {
      expect(screen.getByTestId('behavior-export-success')).toHaveTextContent(
        'yassinechouraichi-analytics-behavior_complet_2026-11-07_to_2026-12-04.zip'
      );
    });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('renders an accessible alert on export failure without getting stuck', async () => {
    vi.spyOn(apiModule, 'downloadBehaviorExport').mockRejectedValue(new Error('Session expirée'));

    render(
      <BehaviorExportModal
        open
        onOpenChange={vi.fn()}
        filters={baseFilters}
        currentView="overview"
        currentViewLabel="Vue d’ensemble"
      />
    );

    fireEvent.click(screen.getByTestId('behavior-export-confirm'));

    await waitFor(() => {
      expect(screen.getByTestId('behavior-export-error')).toHaveTextContent('Session expirée');
    });
    expect(screen.getByTestId('behavior-export-confirm')).not.toBeDisabled();
  });
});
