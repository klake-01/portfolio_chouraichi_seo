import { describe, it, expect } from 'vitest';
import {
  isOpenRouterModelStrictlyFree,
  isGeminiModelFree,
  validateZeroCostModel,
  buildEditorialPrompt,
} from '../../backend/src/utils/aiFreeAdapters';

describe('4-Layer Zero-Cost Model Guard & Editorial Prompts', () => {
  describe('Layer 1: OpenRouter Pricing Dimension Validator', () => {
    it('should accept models ending in :free with zero pricing', () => {
      const freeModel = {
        id: 'meta-llama/llama-3.3-70b-instruct:free',
        name: 'Llama 3.3 (Free)',
        pricing: { prompt: 0, completion: 0, request: 0, image: 0 },
      };
      expect(isOpenRouterModelStrictlyFree(freeModel)).toBe(true);
    });

    it('should accept models ending in :free with string zero pricing "0"', () => {
      const freeModel = {
        id: 'google/gemini-2.0-flash-exp:free',
        name: 'Gemini Flash Exp (Free)',
        pricing: { prompt: '0', completion: '0', request: '0', image: '0' },
      };
      expect(isOpenRouterModelStrictlyFree(freeModel)).toBe(true);
    });

    it('should reject models with non-zero prompt cost', () => {
      const paidModel = {
        id: 'openai/gpt-4o',
        name: 'GPT-4o',
        pricing: { prompt: 0.000005, completion: 0.000015, request: 0, image: 0 },
      };
      expect(isOpenRouterModelStrictlyFree(paidModel)).toBe(false);
    });

    it('should reject models without :free suffix if pricing is undefined', () => {
      const unverifiedModel = {
        id: 'anthropic/claude-3.5-sonnet',
        name: 'Claude 3.5 Sonnet',
      };
      expect(isOpenRouterModelStrictlyFree(unverifiedModel)).toBe(false);
    });
  });

  describe('Google Gemini Free Tier Allowlist', () => {
    it('should accept verified free-tier models', () => {
      expect(isGeminiModelFree('gemini-2.0-flash')).toBe(true);
      expect(isGeminiModelFree('gemini-1.5-flash')).toBe(true);
      expect(isGeminiModelFree('models/gemini-2.5-flash')).toBe(true);
      expect(isGeminiModelFree('gemma-3-27b-it')).toBe(true);
    });

    it('should reject billing-only or non-allowlisted models', () => {
      expect(isGeminiModelFree('gemini-1.5-pro')).toBe(false);
      expect(isGeminiModelFree('gemini-ultra')).toBe(false);
      expect(isGeminiModelFree('gpt-4')).toBe(false);
    });
  });

  describe('Layer 2: Unified Validator validateZeroCostModel', () => {
    it('should validate OpenRouter zero cost based on :free suffix', () => {
      expect(validateZeroCostModel('OPENROUTER', 'meta-llama/llama-3.3-70b-instruct:free')).toBe(true);
      expect(validateZeroCostModel('OPENROUTER', 'openai/gpt-4o')).toBe(false);
    });

    it('should validate Gemini zero cost based on allowlist', () => {
      expect(validateZeroCostModel('GEMINI', 'gemini-2.0-flash')).toBe(true);
      expect(validateZeroCostModel('GEMINI', 'gemini-1.5-pro')).toBe(false);
    });
  });

  describe('Anti-Slop Editorial Prompts & Regional Context', () => {
    it('should include anti-slop guidelines and Moroccan/MENA context in French', () => {
      const { system, user } = buildEditorialPrompt('METADATA_GEN', 'metaDescription', {
        title: 'Audit SEO Casablanca',
        targetKeyword: 'audit seo casablanca',
        language: 'fr',
      });

      expect(system).toContain('INTERDICTION FORMELLE des clichés et platitudes d\'IA');
      expect(system).toContain('marocain');
      expect(system).toContain('CNDP Loi 09-08');
      expect(user).toContain('Opération demandée : METADATA_GEN');
      expect(user).toContain('Champ cible : metaDescription');
      expect(user).toContain('audit seo casablanca');
    });

    it('should generate English anti-slop guidelines when language is en', () => {
      const { system, user } = buildEditorialPrompt('OUTLINE_GEN', 'contentHtml', {
        title: 'B2B SEO Strategy Morocco',
        targetKeyword: 'b2b seo morocco',
        language: 'en',
      });

      expect(system).toContain('STRICTLY FORBIDDEN: AI clichés');
      expect(user).toContain('b2b seo morocco');
    });
  });
});
