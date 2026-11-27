# Legal Information Required

**Website:** https://www.yassinechouraichi.com/  
**Status:** Architecture Implemented with Standard Compliance Placeholders  
**Date:** November 10, 2026

---

## 1. Overview

To maintain complete legal integrity without inventing corporate numbers or registered addresses, all legal documents on the website have been authored with standardized, explicit bracketed placeholders.

This document lists all placeholders currently embedded in the bilingual legal pages, their exact meaning, and how to replace them once official corporate documents are ready.

---

## 2. Checklist of Required Business Information

| Placeholder | Meaning / Expected Format | Found in Pages |
|:---|:---|:---|
| `[LEGAL_ENTITY_NAME]` | Official Registered Entity Name (e.g., *Yassine Chouraichi EI*, *Chouraichi Digital Consulting SARL*) | `PrivacyPolicyPage.tsx`, `TermsPage.tsx`, `LegalNoticePage.tsx` |
| `[REGISTERED_OFFICE_ADDRESS]` | Full Registered Commercial Address (e.g., *Bd Zerktouni, Casablanca, Maroc*) | `PrivacyPolicyPage.tsx`, `LegalNoticePage.tsx` |
| `[BUSINESS_REGISTRATION_NUMBER]` | Commercial Registry Number (Numéro RC au Maroc / SIREN en France) | `PrivacyPolicyPage.tsx`, `TermsPage.tsx`, `LegalNoticePage.tsx` |
| `[TAX_VAT_ICE_NUMBER]` | Common Identifier of Enterprise (Identifiant Commun de l'Entreprise - ICE au Maroc, ou N° TVA intracommunautaire) | `PrivacyPolicyPage.tsx`, `LegalNoticePage.tsx` |
| `[PROFESSIONAL_TAX_NUMBER]` | Taxe Professionnelle (TP) ou Identifiant Fiscal (IF) au Maroc | `LegalNoticePage.tsx` |
| `[TELEPHONE_NUMBER]` | Official Business Phone / WhatsApp Line (e.g., *+212 6 XX XX XX XX*) | `LegalNoticePage.tsx` |
| `[HOSTING_PROVIDER_NAME]` | Cloud hosting provider identity (e.g., *Vercel Inc.*, *Hostinger International Ltd.*, *Cloudflare Inc.*) | `LegalNoticePage.tsx` |
| `[HOSTING_PROVIDER_ADDRESS]` | Official address of host headquarters (e.g., *Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA*) | `LegalNoticePage.tsx` |
| `[HOSTING_PROVIDER_WEBSITE]` | Host technical domain (e.g., *https://vercel.com*) | `LegalNoticePage.tsx` |
| `[INSURANCE_CARRIER_NAME]` | Professional Indemnity / Liability Insurance provider (e.g., *AXA Assurance Maroc*, *Hiscox*, etc.) | `TermsPage.tsx`, `LegalNoticePage.tsx` |
| `[INSURANCE_POLICY_NUMBER]` | Policy / Contract number of professional indemnity insurance | `LegalNoticePage.tsx` |
| `[APPLICABLE_COURT_JURISDICTION]` | Competent commercial court (e.g., *Tribunal de Commerce de Casablanca*) | `TermsPage.tsx` |
| `[PAYS_DE_DROIT_APPLICABLE]` | Governing commercial law country (e.g., *Royaume du Maroc*) | `TermsPage.tsx` |

---

## 3. How to Update

All legal pages are located in the directory:
`c:\Users\HP\Desktop\portfolio_version_2\src\pages\legal\`

Files to inspect and update:
1. `PrivacyPolicyPage.tsx`
2. `CookiePolicyPage.tsx`
3. `TermsPage.tsx`
4. `LegalNoticePage.tsx`
5. `AccessibilityPage.tsx`
6. `PrivacyRequestsPage.tsx`
7. `DisclaimerPage.tsx`

Once updated with your final details, simply run:
```bash
npm run build
```
The automated Vite SEO Prerender plugin will instantaneously recompile all 14 static HTML pages in `dist/` with your exact corporate data.

