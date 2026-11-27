# ADR-003: Multi-Jurisdiction Client-Side Privacy Consent Architecture

- **Status:** Accepted (retro-documented)
- **Date:** 2026-11-14
- **Deciders:** Compliance Architect & Web Developer

## Context
The website provides consulting services to clients in Morocco, the European Union, the United Kingdom, the United States, and the United Arab Emirates. It must comply simultaneously with Moroccan Law 09-08 (CNDP), EU/UK GDPR, California CCPA/CPRA, and UAE Federal Decree-Law No. 45/2021. In particular, non-essential tracking cookies (such as Google Analytics 4) cannot execute prior to affirmative, informed user consent.

## Decision
1. Implement a client-side singleton consent manager (`src/services/consentManager.ts`) that initializes Google Consent Mode v2 default `denied` states before any external telemetry scripts execute.
2. Support browser-level Global Privacy Control (GPC) via `navigator.globalPrivacyControl`, automatically opting privacy-conscious users out of non-essential storage.
3. Deploy an accessible 3-action banner (`src/components/compliance/CookieConsentBanner.tsx`) ensuring refusal has equal visual prominence to acceptance, complemented by a persistent footer trigger allowing consent withdrawal at any time.

## Consequences
- **Positive:**
  - Full regulatory compliance across all target geographic markets.
  - Zero third-party telemetry scripts load without consent.
  - No dependence on expensive third-party consent SaaS platforms (e.g. OneTrust, Cookiebot).
- **Negative:**
  - Anonymous traffic metrics are reduced for users who refuse consent or broadcast GPC signals.
