# Cookie and Local Storage Audit Report

**Website:** https://www.yassinechouraichi.com/  
**Consultant & Publisher:** Yassine CHOURAICHI  
**Audit Date:** November 10, 2026  
**Auditor:** Senior Compliance & Web Performance Architecture  
**Standards:** EU GDPR & ePrivacy Directive (Directive 2002/58/EC), UK Data Protection Act 2018, California CCPA / CPRA, UAE Federal Decree-Law No. 45/2021, Morocco Law 09-08 (CNDP).

---

## 1. Executive Summary

A comprehensive source code and network telemetry audit was conducted on the Yassine CHOURAICHI portfolio codebase. 

Prior to this implementation:
- The website operated with zero third-party tracking cookies or marketing pixels running prior to consent.
- Basic user preferences (theme and quick audit parameters) were stored locally.

Following this implementation:
- A fully compliant **Cookie Consent Management System** was engineered and deployed.
- **Google Consent Mode v2** defaults are initialized prior to any external scripts (`ad_storage: 'denied'`, `analytics_storage: 'denied'`, `ad_user_data: 'denied'`, `ad_personalization: 'denied'`).
- **Global Privacy Control (GPC)** signal is natively detected (`navigator.globalPrivacyControl`), automatically disabling non-essential cookies for privacy-conscious users.
- A persistent footer trigger (`Paramètres des cookies` / `Cookie Settings`) allows visitors to modify or withdraw consent at any time.

---

## 2. Technical Cookie and Storage Inventory

The table below reflects the exact inventory of cookies and browser storage keys utilized by the application:

| Key / Cookie Name | Storage Mechanism | Provider | Category | Purpose | Retention | Consent Required |
|:---|:---|:---|:---|:---|:---|:---|
| `yc_cookie_consent_v1` | `localStorage` | www.yassinechouraichi.com (First-party) | Strictly Necessary | Records user cookie preferences (categories accepted/rejected, timestamp, schema version, GPC status). | 12 months | No (Exempt) |
| `yc_lang_choice` | `localStorage` | www.yassinechouraichi.com (First-party) | Functional | Remembers the selected interface language (`fr` or `en`) for returning visitors. | 12 months | Yes (Default Opt-In) |
| `_ga` | HTTP Cookie | Google LLC (`.yassinechouraichi.com`) | Analytics | Distinguishes unique users anonymously for GA4 audience measurement under Google Consent Mode v2. | 24 months | Yes (Explicit Consent Only) |
| `_ga_*` | HTTP Cookie | Google LLC (`.yassinechouraichi.com`) | Analytics | Maintains anonymous session state and interaction count in Google Analytics 4. | 24 months | Yes (Explicit Consent Only) |

---

## 3. Cookie Categories Defined in Preference Center

1. **Strictly Necessary (Always Active, Non-Toggleable)**
   - Technical cookies and local storage tokens without which the website cannot securely function.
   - Purpose: CSRF security, route integrity, loading optimization, and recording privacy consent status.
   - Legal Basis: Legitimate interest and technical necessity under ePrivacy Article 5.3 exemptions.

2. **Functional Preferences**
   - Saves language choice and interface personalization.
   - Legal Basis: Consent (can be toggled in Preference Center).

3. **Audience Measurement & Analytics**
   - Telemetry measuring traffic, bounce rate, top landing pages, and device distribution.
   - Zero raw IP addresses collected; telemetry is anonymized.
   - Tied directly to Google Consent Mode v2 (`analytics_storage`).

4. **Marketing & Conversion Tracking**
   - Measures campaign performance for SEO audit requests.
   - Tied to `ad_storage`, `ad_user_data`, and `ad_personalization`.
   - Disabled by default; zero ad networks or data broker reselling.

---

## 4. Global Privacy Control (GPC) Integration

In adherence to California CPRA, Colorado Privacy Act (CPA), and emerging global privacy signals:
- The consent manager queries `window.globalPrivacyControl` or `navigator.globalPrivacyControl`.
- When set to `true`, the banner informs the user that their GPC signal has been automatically honored.
- All non-essential categories (analytics, marketing) are locked in the `false` state unless explicitly overridden.

---

## 5. Verification Checklist

- [x] Zero optional trackers fire before user clicks "Accept All" or saves custom preferences.
- [x] Equal prominence between "Accept All" and "Reject Non-Essential" (zero dark patterns).
- [x] Clear explanation of every tracker with exact duration and provider in `CookiePolicyPage.tsx`.
- [x] Direct modal opening button accessible from footer on every page.
- [x] Fully compliant with Moroccan CNDP guidelines regarding clear consent and user revocation rights.

