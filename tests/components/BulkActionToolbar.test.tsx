import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BulkActionToolbar } from '../../src/pages/admin/components/BulkActionToolbar';

describe('BulkActionToolbar (Phase 0.5 Component Gate)', () => {
  it('renders nothing when selectedCount is 0', () => {
    const { container } = render(
      <BulkActionToolbar
        selectedCount={0}
        isTrashView={false}
        onClearSelection={vi.fn()}
        onBulkTrash={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('displays active soft-delete controls when items are selected in Active view', () => {
    const onClear = vi.fn();
    const onTrash = vi.fn();

    render(
      <BulkActionToolbar
        selectedCount={3}
        isTrashView={false}
        onClearSelection={onClear}
        onBulkTrash={onTrash}
      />
    );

    expect(screen.getByTestId('bulk-action-toolbar')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('éléments sélectionnés')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('bulk-clear-btn'));
    expect(onClear).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('bulk-trash-btn'));
    expect(onTrash).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('bulk-restore-btn')).not.toBeInTheDocument();
    expect(screen.queryByTestId('bulk-purge-btn')).not.toBeInTheDocument();
  });

  it('displays Restore and Permanent Purge controls when viewing Corbeille (Trash)', () => {
    const onRestore = vi.fn();
    const onPurge = vi.fn();

    render(
      <BulkActionToolbar
        selectedCount={2}
        isTrashView={true}
        onClearSelection={vi.fn()}
        onBulkRestore={onRestore}
        onBulkPurge={onPurge}
      />
    );

    fireEvent.click(screen.getByTestId('bulk-restore-btn'));
    expect(onRestore).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('bulk-purge-btn'));
    expect(onPurge).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('bulk-trash-btn')).not.toBeInTheDocument();
  });
});
