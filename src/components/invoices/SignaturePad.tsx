/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Accessible HiDPI E-Signature Pad supporting both:
 *  - DRAW mode: smooth HTML5 Canvas pointer/touch/stylus drawing
 *  - TYPE mode: executive calligraphic text rendered to a crisp transparent PNG
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Type as TypeIcon, Check } from 'lucide-react';

export type SignaturePadMode = 'DRAW' | 'TYPE';

interface SignaturePadProps {
  language: 'fr' | 'en';
  defaultTypedName?: string;
  disabled?: boolean;
  onChange: (signatureDataUrl: string | null, mode: SignaturePadMode) => void;
}

const FONT_STYLES = [
  {
    id: 'executive',
    labelFr: 'Calligraphie',
    labelEn: 'Calligraphic',
    fontSpec: 'italic 44px "Georgia", "Times New Roman", serif',
  },
  {
    id: 'classic',
    labelFr: 'Manuscrit',
    labelEn: 'Script',
    fontSpec: 'italic 46px "Brush Script MT", "Segoe Script", "Snell Roundhand", cursive, serif',
  },
  {
    id: 'modern',
    labelFr: 'Moderne',
    labelEn: 'Modern',
    fontSpec: '600 italic 36px "Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  },
] as const;

export const SignaturePad: React.FC<SignaturePadProps> = ({
  language,
  defaultTypedName = '',
  disabled = false,
  onChange,
}) => {
  const isEn = language === 'en';
  const [mode, setMode] = useState<SignaturePadMode>('DRAW');
  const [typedText, setTypedText] = useState<string>(defaultTypedName);
  const [fontStyleIdx, setFontStyleIdx] = useState<number>(0);
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Keep typed default synced if parent fills signerName before user edits
  useEffect(() => {
    if (!typedText && defaultTypedName) {
      setTypedText(defaultTypedName);
    }
  }, [defaultTypedName]);

  // Initialize crisp HiDPI canvas for DRAW mode
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(280, Math.round(rect.width || 520));
    const height = 176;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#171B19';
    ctx.lineWidth = 2.4;
  }, []);

  useEffect(() => {
    if (mode === 'DRAW') {
      initCanvas();
      setHasDrawn(false);
      onChange(null, 'DRAW');
    }
  }, [mode, initCanvas]);

  // Render typed signature onto an offscreen PNG canvas
  const renderTypedSignaturePng = useCallback(
    (text: string, styleIndex: number): string | null => {
      const trimmed = text.trim();
      if (trimmed.length < 2) return null;

      const offscreen = document.createElement('canvas');
      offscreen.width = 760;
      offscreen.height = 200;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return null;

      ctx.clearRect(0, 0, offscreen.width, offscreen.height);
      const style = FONT_STYLES[styleIndex] || FONT_STYLES[0];
      ctx.font = style.fontSpec;
      ctx.fillStyle = '#171B19';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Auto-scale if name is very long so it never clips
      const metrics = ctx.measureText(trimmed);
      const maxWidth = offscreen.width - 64;
      if (metrics.width > maxWidth && metrics.width > 0) {
        const scale = maxWidth / metrics.width;
        ctx.save();
        ctx.translate(offscreen.width / 2, offscreen.height / 2);
        ctx.scale(scale, scale);
        ctx.fillText(trimmed, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(trimmed, offscreen.width / 2, offscreen.height / 2);
      }

      // Subtle executive underline flourish
      ctx.strokeStyle = '#276A3C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const lineW = Math.min(metrics.width * 0.72, 340);
      ctx.moveTo(offscreen.width / 2 - lineW / 2, offscreen.height / 2 + 34);
      ctx.quadraticCurveTo(
        offscreen.width / 2,
        offscreen.height / 2 + 29,
        offscreen.width / 2 + lineW / 2,
        offscreen.height / 2 + 34
      );
      ctx.stroke();

      return offscreen.toDataURL('image/png');
    },
    []
  );

  useEffect(() => {
    if (mode === 'TYPE') {
      const png = renderTypedSignaturePng(typedText, fontStyleIdx);
      onChange(png, 'TYPE');
    }
  }, [mode, typedText, fontStyleIdx, renderTypedSignaturePng]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || mode !== 'DRAW') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#171B19';
      ctx.fill();
    }
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || disabled || mode !== 'DRAW') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const prev = lastPointRef.current;
    if (!canvas || !ctx || !prev) return;

    const curr = getPoint(e);
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();

    lastPointRef.current = curr;
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if pointer capture already released
      }
      onChange(canvas.toDataURL('image/png'), 'DRAW');
    }
  };

  const handleClear = () => {
    if (mode === 'DRAW') {
      initCanvas();
      setHasDrawn(false);
      onChange(null, 'DRAW');
    } else {
      setTypedText('');
      onChange(null, 'TYPE');
    }
  };

  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={isEn ? 'Signature method' : 'Méthode de signature'}
          className="inline-flex rounded-xl bg-[#F3F4F0] p-1 border border-[#E5E8E2]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'DRAW'}
            disabled={disabled}
            onClick={() => setMode('DRAW')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === 'DRAW'
                ? 'bg-[#171B19] text-white shadow-xs'
                : 'text-[#525650] hover:text-[#171B19]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
            {isEn ? 'Draw' : 'Dessiner'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'TYPE'}
            disabled={disabled}
            onClick={() => setMode('TYPE')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === 'TYPE'
                ? 'bg-[#171B19] text-white shadow-xs'
                : 'text-[#525650] hover:text-[#171B19]'
            }`}
          >
            <TypeIcon className="w-3.5 h-3.5" aria-hidden="true" />
            {isEn ? 'Type' : 'Taper'}
          </button>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#525650] hover:text-[#171B19] hover:bg-[#F3F4F0] transition-colors"
        >
          <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
          {isEn ? 'Clear' : 'Effacer'}
        </button>
      </div>

      {/* DRAW Mode */}
      {mode === 'DRAW' ? (
        <div className="relative rounded-xl border-2 border-dashed border-[#CBD2C9] bg-white overflow-hidden focus-within:border-[#276A3C] transition-colors">
          <canvas
            ref={canvasRef}
            data-testid="signature-canvas"
            aria-label={
              isEn
                ? 'Signature drawing canvas. Use mouse or touch to draw your signature.'
                : 'Zone de signature manuscrite. Utilisez la souris ou le doigt pour signer.'
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="block w-full h-[176px] cursor-crosshair touch-none select-none"
          />
          {/* Baseline guide */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-6 right-6 bottom-8 border-b border-[#E5E8E2]"
          />
          {!hasDrawn && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-medium text-[#6B7168]"
            >
              {isEn ? 'Sign inside this area with mouse or finger' : 'Signez ici à la souris ou au doigt'}
            </div>
          )}
        </div>
      ) : (
        /* TYPE Mode */
        <div className="space-y-3">
          <div>
            <label
              htmlFor="typed-signature-input"
              className="block text-xs font-semibold text-[#525650] mb-1"
            >
              {isEn ? 'Type your full name' : 'Saisissez votre nom complet'}
            </label>
            <input
              id="typed-signature-input"
              data-testid="signature-type-input"
              type="text"
              disabled={disabled}
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder={isEn ? 'e.g. Sarah Benali' : 'ex. Karim El Mansouri'}
              className="w-full rounded-xl border border-[#DCE1D9] bg-white px-3.5 py-2.5 text-sm text-[#171B19] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#276A3C]/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FONT_STYLES.map((style, idx) => (
              <button
                key={style.id}
                type="button"
                disabled={disabled}
                onClick={() => setFontStyleIdx(idx)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                  fontStyleIdx === idx
                    ? 'border-[#276A3C] bg-[#F2F7F0] text-[#171B19]'
                    : 'border-[#E5E8E2] bg-white text-[#525650] hover:bg-[#FAFAF8]'
                }`}
              >
                {fontStyleIdx === idx && <Check className="w-3 h-3 text-[#276A3C]" aria-hidden="true" />}
                {isEn ? style.labelEn : style.labelFr}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#DCE1D9] bg-white px-4 py-6 min-h-[108px] flex items-center justify-center overflow-hidden">
            {typedText.trim().length >= 2 ? (
              <span
                className="text-[#171B19] text-center break-words max-w-full"
                style={{
                  font: FONT_STYLES[fontStyleIdx].fontSpec,
                }}
              >
                {typedText.trim()}
              </span>
            ) : (
              <span className="text-xs text-[#6B7168]">
                {isEn ? 'Live signature preview will appear here' : 'L’aperçu de votre signature apparaîtra ici'}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
