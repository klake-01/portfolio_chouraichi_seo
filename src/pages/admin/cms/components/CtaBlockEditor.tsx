import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ExternalLink, PenLine, RefreshCw, RotateCcw } from 'lucide-react';
import { CmsCtaTemplate, TiptapNode } from '../types';
import { createCtaBlock } from '../../../../utils/tiptapDocumentEngine';
import { CTA_STYLES, CTA_TYPE_LABEL, CtaPreview } from './CtaPreview';

const FIELDS = ['ctaType', 'title', 'description', 'buttonText', 'destinationUrl', 'visualStyle'] as const;
const INPUT =
  'w-full h-9 px-2.5 bg-white border border-[#E8EAE5] rounded-lg text-sm text-[#171916] placeholder:text-[#6E736B] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25';

interface Props {
  node: TiptapNode;
  index: number;
  onUpdate: (index: number, updater: (node: TiptapNode) => TiptapNode) => void;
  ctaTemplates: CmsCtaTemplate[];
  articleLanguage?: string;
  siteTargets?: Array<{ urlPath: string; title: string }>;
}

const normalizePath = (u: string) => {
  const p = (u || '').split(/[?#]/)[0].toLowerCase();
  return p && !p.endsWith('/') && !/\.[a-z0-9]{2,5}$/.test(p) ? `${p}/` : p;
};

/** CTA block in the article canvas: pick a template visually, see the real rendering, customise if needed. */
export const CtaBlockEditor: React.FC<Props> = ({ node, index, onUpdate, ctaTemplates, articleLanguage = 'fr', siteTargets = [] }) => {
  const attrs = (node.attrs || {}) as Record<string, any>;
  const [pickerOpen, setPickerOpen] = useState(!attrs.ctaTemplateId && !attrs.customized);
  const [editing, setEditing] = useState(Boolean(attrs.customized));
  const template = ctaTemplates.find((t) => t.id === attrs.ctaTemplateId);
  const outdated = Boolean(template && !attrs.customized && FIELDS.some((f) => String(attrs[f] ?? '') !== String((template as any)[f] ?? '')));

  const sorted = useMemo(
    () => [...ctaTemplates].sort((a, b) => Number(b.language === articleLanguage) - Number(a.language === articleLanguage) || a.name.localeCompare(b.name)),
    [ctaTemplates, articleLanguage]
  );

  const setField = (key: string, value: string) =>
    onUpdate(index, (prev) => ({ ...prev, attrs: { ...(prev.attrs || {}), [key]: value, customized: true } }));

  const url = String(attrs.destinationUrl || '');
  const internal = url.startsWith('/');
  const knownPage = !internal || siteTargets.length === 0 || siteTargets.some((t) => normalizePath(t.urlPath) === normalizePath(url));
  const wrongLang = internal && ((articleLanguage === 'en' && !url.startsWith('/en/')) || (articleLanguage === 'fr' && url.startsWith('/en/')));

  return (
    <div className="space-y-3" data-testid={`cta-block-${index}`}>
      {/* Template bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          aria-expanded={pickerOpen}
          className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-lg border border-[#E8EAE5] bg-white px-2.5 text-xs font-medium text-[#171916] hover:border-[#D5D8D0] cursor-pointer"
          data-testid={`cta-template-picker-btn-${index}`}
        >
          <span className="text-[#60655C]">Modèle :</span>
          <span className="truncate">{template ? template.name : attrs.ctaTemplateId ? 'Modèle archivé' : 'Personnalisé'}</span>
          {attrs.customized && template && <span className="text-[#9A5B00]">· personnalisé</span>}
          <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
        </button>
        <div className="flex items-center gap-1">
          {attrs.customized && template && (
            <button
              type="button"
              onClick={() => {
                onUpdate(index, () => createCtaBlock(template));
                setEditing(false);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE] cursor-pointer"
              data-testid={`cta-reset-${index}`}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Revenir au modèle
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-pressed={editing}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#525650] hover:bg-[#F1F2EE] cursor-pointer"
            data-testid={`cta-edit-toggle-${index}`}
          >
            <PenLine className="h-3.5 w-3.5" /> {editing ? 'Terminer' : 'Personnaliser'}
          </button>
        </div>
      </div>

      {outdated && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F3DEB4] bg-[#FFF8EB] px-3 py-2 text-xs text-[#8A5A00]" data-testid={`cta-outdated-${index}`}>
          <span>Le modèle « {template!.name} » a été modifié depuis son insertion.</span>
          <button
            type="button"
            onClick={() => onUpdate(index, () => createCtaBlock(template!))}
            className="inline-flex items-center gap-1 font-semibold text-[#171916] hover:underline cursor-pointer"
            data-testid={`cta-sync-${index}`}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Mettre à jour
          </button>
        </div>
      )}

      {pickerOpen && (
        <div className="rounded-xl border border-[#E8EAE5] bg-[#FAFAF8] p-2" data-testid={`cta-template-picker-${index}`}>
          {sorted.length === 0 ? (
            <p className="px-2 py-3 text-xs text-[#60655C]">Aucun modèle actif : créez-en dans Templates & Redirections.</p>
          ) : (
            <ul className="grid gap-2 @lg:grid-cols-2">
              {sorted.map((t) => {
                const active = t.id === attrs.ctaTemplateId && !attrs.customized;
                const otherLang = t.language !== articleLanguage;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdate(index, () => createCtaBlock(t));
                        setPickerOpen(false);
                        setEditing(false);
                      }}
                      className={`w-full rounded-lg border bg-white p-2 text-left transition-colors cursor-pointer ${active ? 'border-[#92CC64] ring-2 ring-[#92CC64]/30' : 'border-[#E8EAE5] hover:border-[#C8E5B4]'}`}
                      data-testid={`cta-template-option-${t.id}`}
                    >
                      <span className="mb-1.5 flex items-center justify-between gap-2 px-1 text-[11px]">
                        <span className="truncate font-medium text-[#171916]">{t.name}</span>
                        <span className={`shrink-0 ${otherLang ? 'text-[#B42318]' : 'text-[#9A9E96]'}`}>
                          {t.language.toUpperCase()}
                          {active && <Check className="ml-1 inline h-3 w-3 text-[#276A3C]" />}
                        </span>
                      </span>
                      <CtaPreview cta={{ ...t, ctaTrackingId: t.trackingId }} compact />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <a
            href="/my-admin-portfolio-dashboard?cmsTab=cms-templates"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 px-1 text-xs font-medium text-[#276A3C] hover:underline"
          >
            Gérer les modèles <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* What readers will see */}
      <CtaPreview cta={{ ...attrs, language: articleLanguage }} />

      {editing && (
        <div className="grid gap-2 rounded-xl border border-[#E8EAE5] bg-white p-3 @lg:grid-cols-2" data-testid={`cta-fields-${index}`}>
          <label className="block text-[11px] font-medium text-[#60655C] @lg:col-span-2">
            Titre
            <input value={String(attrs.title || '')} onChange={(e) => setField('title', e.target.value)} className={`${INPUT} mt-1`} data-testid={`cta-title-${index}`} />
          </label>
          <label className="block text-[11px] font-medium text-[#60655C] @lg:col-span-2">
            Description
            <textarea
              value={String(attrs.description || '')}
              onChange={(e) => setField('description', e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-[#E8EAE5] bg-white px-2.5 py-2 text-sm text-[#171916] focus:border-[#276A3C] focus:outline-none focus:ring-2 focus:ring-[#92CC64]/25"
            />
          </label>
          <label className="block text-[11px] font-medium text-[#60655C]">
            Bouton
            <input value={String(attrs.buttonText || '')} onChange={(e) => setField('buttonText', e.target.value)} className={`${INPUT} mt-1`} />
          </label>
          <label className="block text-[11px] font-medium text-[#60655C]">
            Destination
            <input
              value={url}
              onChange={(e) => setField('destinationUrl', e.target.value)}
              list={`cta-dest-${index}`}
              className={`${INPUT} mt-1 font-mono text-[13px]`}
              data-testid={`cta-destination-${index}`}
            />
            <datalist id={`cta-dest-${index}`}>
              {siteTargets.slice(0, 80).map((t) => (
                <option key={t.urlPath} value={t.urlPath}>
                  {t.title}
                </option>
              ))}
            </datalist>
            {(!knownPage || wrongLang) && (
              <span className="mt-1 block text-[11px] text-[#B42318]">
                {!knownPage ? 'Page absente du site publié.' : 'Destination dans une autre langue que l’article.'}
              </span>
            )}
          </label>
          <div className="@lg:col-span-2">
            <p className="text-[11px] font-medium text-[#60655C]">Style</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {CTA_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setField('visualStyle', st.id)}
                  aria-pressed={attrs.visualStyle === st.id}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs cursor-pointer ${attrs.visualStyle === st.id ? 'border-[#276A3C] text-[#171916]' : 'border-[#E8EAE5] text-[#525650] hover:border-[#D5D8D0]'}`}
                >
                  <span className={`h-3.5 w-3.5 rounded border ${st.swatch}`} aria-hidden="true" />
                  {st.label}
                </button>
              ))}
              <span className="ml-auto self-center text-[11px] text-[#9A9E96]">{CTA_TYPE_LABEL[String(attrs.ctaType)] || attrs.ctaType}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
