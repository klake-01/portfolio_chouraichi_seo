import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ConfirmDeleteModal } from '../../src/pages/admin/components/ConfirmDeleteModal';

describe('ConfirmDeleteModal (Phase 0.5 Component Gate)', () => {
  it('renders accessible permanent purge dialog and triggers callbacks accurately', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <ConfirmDeleteModal
        isOpen={true}
        mode="PERMANENT_PURGE"
        entityLabel="prospect(s)"
        itemCount={2}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Suppression définitive requise')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('confirm-delete-cancel-btn'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('confirm-delete-submit-btn'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('does not render dialog when isOpen is false', () => {
    render(
      <ConfirmDeleteModal
        isOpen={false}
        mode="SOFT_DELETE"
        entityLabel="audit(s)"
        itemCount={1}
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />
    );
    expect(screen.queryByTestId('confirm-delete-modal')).not.toBeInTheDocument();
  });
});
