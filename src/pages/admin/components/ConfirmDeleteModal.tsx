import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  mode: 'SOFT_DELETE' | 'PERMANENT_PURGE';
  entityLabel: string;
  itemCount: number;
  targetName?: string;
  isProcessing?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Accessible confirmation modal for single or bulk destructive admin operations.
 */
export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  mode,
  entityLabel,
  itemCount,
  targetName,
  isProcessing = false,
  onCancel,
  onConfirm
}) => {
  if (!isOpen) return null;

  const isPermanent = mode === 'PERMANENT_PURGE';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      data-testid="confirm-delete-modal"
    >
      <div className="bg-white rounded-3xl max-w-md w-full border border-[#E8EAE5] shadow-[0_20px_50px_rgba(23,25,22,0.18)] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E8EAE5] bg-[#FAFAF8] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isPermanent
                  ? 'bg-red-100 text-red-700 border border-red-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3
              id="confirm-delete-title"
              className="font-bold text-base text-[#171916] font-display"
            >
              {isPermanent ? 'Suppression définitive requise' : 'Déplacer vers la corbeille'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            aria-label="Fermer la confirmation"
            className="p-1.5 rounded-lg text-[#60655C] hover:text-[#171916] hover:bg-[#F1F2EE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-[#525650] leading-relaxed">
          {targetName ? (
            <p>
              Vous êtes sur le point de{' '}
              <strong className="text-[#171916]">
                {isPermanent ? 'supprimer définitivement' : 'déplacer vers la corbeille'}
              </strong>{' '}
              l'enregistrement <span className="font-semibold text-[#171916]">{targetName}</span> ({entityLabel}).
            </p>
          ) : (
            <p>
              Vous êtes sur le point de{' '}
              <strong className="text-[#171916]">
                {isPermanent ? 'supprimer définitivement' : 'déplacer vers la corbeille'}
              </strong>{' '}
              <span className="font-mono font-bold text-[#171916] tabular-nums">{itemCount}</span>{' '}
              {entityLabel}.
            </p>
          )}

          {isPermanent ? (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              Action irréversible : les données sélectionnées seront effacées de PostgreSQL de manière définitive.
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E8EAE5] text-xs text-[#525650]">
              Les éléments placés dans la corbeille restent récupérables à tout moment depuis l'onglet Corbeille.
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-[#E8EAE5] bg-[#FAFAF8] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            data-testid="confirm-delete-cancel-btn"
            className="px-4 py-2 text-xs font-semibold text-[#525650] bg-white border border-[#E8EAE5] hover:bg-[#F1F2EE] hover:text-[#171916] rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            data-testid="confirm-delete-submit-btn"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {isProcessing
                ? 'Traitement...'
                : isPermanent
                ? 'Confirmer la suppression définitive'
                : 'Confirmer la mise en corbeille'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
