import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

export interface RowActionItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
  testId?: string;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}

export interface RowActionsMenuProps {
  items: RowActionItem[];
  label: string;
  triggerTestId?: string;
  /** Replaces the default "..." icon, e.g. a status pill acting as a menu. */
  triggerContent?: React.ReactNode;
  triggerClassName?: string;
  menuWidth?: number;
}

const MENU_WIDTH = 224;

/**
 * Compact overflow menu for table rows. Rendered with fixed positioning so it is
 * never clipped by scrolling or overflow-hidden table containers.
 */
export const RowActionsMenu: React.FC<RowActionsMenuProps> = ({ items, label, triggerTestId, triggerContent, triggerClassName, menuWidth = MENU_WIDTH }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuHeight = menuRef.current?.offsetHeight ?? items.length * 40 + 8;
    const below = rect.bottom + 6;
    const top = below + menuHeight > window.innerHeight - 8 ? Math.max(8, rect.top - menuHeight - 6) : below;
    const left = Math.min(Math.max(8, rect.right - menuWidth), window.innerWidth - menuWidth - 8);
    setPos({ top, left });
  };

  useLayoutEffect(() => {
    if (open) place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onPointer = (e: MouseEvent) => {
      if (menuRef.current?.contains(e.target as Node) || triggerRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        title={triggerContent ? undefined : label}
        data-testid={triggerTestId}
        onClick={() => setOpen((v) => !v)}
        className={
          triggerClassName ??
          `inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] ${
            open ? 'bg-[#F1F2EE] text-[#171916]' : 'text-[#525650] hover:bg-[#F1F2EE] hover:text-[#171916]'
          }`
        }
      >
        {triggerContent ?? <MoreHorizontal className="w-4 h-4" />}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={label}
          style={{ top: pos.top, left: pos.left, width: menuWidth }}
          className="fixed z-50 p-1 bg-white rounded-xl border border-[#E8EAE5] shadow-[0_12px_32px_-8px_rgba(23,25,22,0.18)]"
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                data-testid={item.testId}
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={`w-full flex items-center gap-2.5 h-10 px-3 rounded-lg text-sm text-left transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none ${
                  item.tone === 'danger'
                    ? 'text-red-700 hover:bg-red-50 focus-visible:bg-red-50'
                    : 'text-[#171916] hover:bg-[#F4F5F1] focus-visible:bg-[#F4F5F1]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.tone === 'danger' ? '' : 'text-[#525650]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
};
