import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WhatsAppWidget } from '../../src/components/whatsapp/WhatsAppWidget';
import { WHATSAPP_CONFIG } from '../../src/components/whatsapp/whatsapp.config';

// Mock GSAP & @gsap/react cleanly for fast deterministic JSDOM testing
vi.mock('gsap', () => {
  const timeline = () => ({
    fromTo: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    to: vi.fn().mockReturnThis(),
    kill: vi.fn(),
  });
  return {
    default: {
      registerPlugin: vi.fn(),
      from: vi.fn(),
      fromTo: vi.fn(),
      to: vi.fn((_el, vars) => {
        vars?.onComplete?.();
        return { kill: vi.fn() };
      }),
      timeline,
      context: vi.fn((fn) => {
        fn?.();
        return { add: vi.fn((f) => f?.()), revert: vi.fn() };
      }),
    },
  };
});

vi.mock('@gsap/react', () => ({
  useGSAP: vi.fn((cb) => {
    cb?.();
    return { context: { revert: vi.fn() }, contextSafe: (f: any) => f };
  }),
}));

describe('WhatsAppWidget Component', () => {
  beforeEach(() => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    }

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('renders a single collapsed floating trigger and opens the contact panel on click', () => {
    render(<WhatsAppWidget lang="fr" />);

    const trigger = screen.getByRole('button', { name: WHATSAPP_CONFIG.triggerAriaLabel.fr });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Yassine Chouraichi')).toBeInTheDocument();
    expect(screen.getByText(/Consultant SEO & Développement/i)).toBeInTheDocument();
    expect(screen.getByText('En ligne')).toBeInTheDocument();
    expect(screen.getByText(/Écrivez-moi directement sur WhatsApp/i)).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/Réponse rapide : moins de 15 min/i);
  });

  it('updates the WhatsApp URL dynamically when selecting service shortcuts and enforces single selection', () => {
    render(<WhatsAppWidget lang="fr" />);

    fireEvent.click(screen.getByRole('button', { name: WHATSAPP_CONFIG.triggerAriaLabel.fr }));

    const seoBtn = screen.getByRole('button', { name: 'SEO' });
    const siteBtn = screen.getByRole('button', { name: 'Site web' });
    const appBtn = screen.getByRole('button', { name: 'Application' });
    const ctaLink = screen.getByRole('link', { name: /Ouvrir la discussion WhatsApp/i });

    expect(ctaLink).toHaveAttribute('target', '_blank');
    expect(ctaLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(ctaLink.getAttribute('href')).toContain(`https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=`);

    // Select SEO
    fireEvent.click(seoBtn);
    expect(seoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(siteBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ctaLink.getAttribute('href')).toBe(
      `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(
        "Bonjour Yassine, je souhaite discuter d'un projet SEO."
      )}`
    );

    // Select Site web (deselects SEO cleanly)
    fireEvent.click(siteBtn);
    expect(siteBtn).toHaveAttribute('aria-pressed', 'true');
    expect(seoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ctaLink.getAttribute('href')).toBe(
      `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(
        "Bonjour Yassine, je souhaite discuter de la création d'un site web."
      )}`
    );

    // Select Application
    fireEvent.click(appBtn);
    expect(appBtn).toHaveAttribute('aria-pressed', 'true');
    expect(siteBtn).toHaveAttribute('aria-pressed', 'false');
    expect(ctaLink.getAttribute('href')).toBe(
      `https://wa.me/${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(
        "Bonjour Yassine, je souhaite discuter du développement d'une application."
      )}`
    );
  });

  it('closes cleanly via close button, Escape key, and supports dismissed state', () => {
    const { rerender } = render(<WhatsAppWidget lang="fr" />);

    const trigger = screen.getByRole('button', { name: WHATSAPP_CONFIG.triggerAriaLabel.fr });
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Escape closes the panel
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape', code: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-open and verify Close button works
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: WHATSAPP_CONFIG.closeTooltip.fr }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<WhatsAppWidget lang="fr" state="dismissed" />);
    expect(
      screen.queryByRole('button', { name: WHATSAPP_CONFIG.triggerAriaLabel.fr })
    ).not.toBeInTheDocument();
  });
});
