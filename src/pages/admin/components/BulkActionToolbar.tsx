import React from 'react';
import { Trash2, RotateCcw, X } from 'lucide-react';

export interface BulkActionToolbarProps {
  selectedCount: number;
  isTrashView: boolean;
  isProcessing?: boolean;
  onClearSelection: () => void;
  onBulkTrash?: () => void;
  onBulkRestore?: () => void;
  onBulkPurge?: () => void;
}

/**
 * Canonical contextual bulk action bar for admin data tables.
 * Supports soft deletion ("Corbeille"), restoration, and explicit permanent purge.
 */
export const BulkActionToolbar: React.FC<BulkActionToolbarProps> = ({
  selectedCount,
  isTrashView,
  isProcessing = false,
  onClearSelection,
  onBulkTrash,
  onBulkRestore,
  onBulkPurge
}) => {
  if (selectedCount <= 0) return null;

  return (
    <div
      role="region"
      aria-label="Actions groupées sur la sélection"
      data-testid="bulk-action-toolbar"
      className="bg-[#171916] text-[#FAFAF8] px-4 py-3 rounded-2xl border border-[#2C302B] shadow-[0_10px_28px_rgba(23,25,22,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 transition-all duration-200"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-[#92CC64] text-[#171916] text-xs font-bold font-mono tabular-nums">
          {selectedCount}
        </span>
        <span className="text-xs font-medium text-[#E8EAE5]">
          {selectedCount > 1 ? 'éléments sélectionnés' : 'élément sélectionné'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onClearSelection}
          disabled={isProcessing}
          data-testid="bulk-clear-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#343832] text-[#C8CBC5] hover:text-white hover:bg-[#232622] transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-3.5 h-3.5" />
          <span>Tout désélectionner</span>
        </button>

        {!isTrashView && onBulkTrash && (
          <button
            type="button"
            onClick={onBulkTrash}
            disabled={isProcessing}
            data-testid="bulk-trash-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Mettre à la corbeille ({selectedCount})</span>
          </button>
        )}

        {isTrashView && onBulkRestore && (
          <button
            type="button"
            onClick={onBulkRestore}
            disabled={isProcessing}
            data-testid="bulk-restore-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-[#92CC64] hover:bg-[#82BD54] text-[#171916] transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurer ({selectedCount})</span>
          </button>
        )}

        {isTrashView && onBulkPurge && (
          <button
            type="button"
            onClick={onBulkPurge}
            disabled={isProcessing}
            data-testid="bulk-purge-btn"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer définitivement ({selectedCount})</span>
          </button>
        )}
      </div>
    </div>
  );
};
