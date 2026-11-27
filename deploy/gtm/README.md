# Google Tag Manager (GTM-KB4MC5RK) → GA4 (G-3DKWWJN1GJ)

## What the site does

- `index.html` (every prerendered page and every SSR blog article) sets Consent Mode v2 defaults to *denied*,
  re-applies a stored cookie choice, then loads GTM. GTM loads only on `yassinechouraichi.com` hosts and never in the admin.
- The cookie banner (`src/services/consentManager.ts`) sends `gtag('consent', 'update', …)`.
- After analytics consent, every site event (`src/analytics/events.ts`) is also pushed to `dataLayer`
  (`src/analytics/analytics.ts` → `pushToDataLayer`): `page_view` on every URL (SPA navigation included), clicks,
  scroll depth, form steps, conversions. Parameters are snake_case: `page_location`, `page_title`, `page_path`,
  `page_type`, `page_language`, `event_category`, `event_kind`, `label`, `href`, `host`, `file`, `cta_id`, `cta_type`,
  `form`, `service`, `budget`, `trigger`, `percent`, `section`.

## GTM setup (once)

1. GTM → Admin → **Import container** → file `gtm-container-ga4-events.json` → workspace *Existing* → **Merge** →
   *Rename conflicting tags, triggers and variables*. It adds the tag `GA4 - site events (dataLayer)`, the trigger
   `CE - site events` and 19 `DLV - …` variables.
2. Open the existing **Google tag** (G-3DKWWJN1GJ) → Configuration settings → add parameter
   `send_page_view` = `false`. The site sends its own `page_view` (after consent, on every navigation); without this
   the landing page is counted twice.
3. **Preview** on https://www.yassinechouraichi.com, accept cookies, click around, then **Submit / Publish**.

## GA4 setup (once)

1. Admin → Data streams → web stream → **Enhanced measurement**: turn off *Page changes based on browser history
   events*, *Scrolls*, *Outbound clicks*, *Form interactions* and *File downloads* (the site sends these itself).
2. Admin → Events (or Key events): mark `contact_form_success` and `audit_request_success` as **key events**
   (optionally `whatsapp_click`, `email_click`, `phone_click`).
3. Admin → Custom definitions → event-scoped dimensions for the parameters you want in reports: `page_type`,
   `page_language`, `form`, `service`, `cta_type`, `cta_id`, `label`, `section`, `trigger`; custom metric `percent`.
