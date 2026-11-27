# Form Components Specification

| Document Metadata | Details |
|---|---|
| Component Family | `Input`, `Textarea`, `Select`, `FormField`, `ContactForm` |
| Directory | `src/components/forms/` and `src/components/ui/` |
| Layer | 05 — Design System & UI/UX Engineering |
| Status | APPROVED |
| Consumers | Contact page, audit modal, newsletter subscribe, search inputs |

---

## 1. Overview & Accessible Form Standard

All form controls must comply with WCAG 2.2 Level AA accessibility:
1. Every input must have an explicitly associated `<label>` using `htmlFor="<id>"`.
2. Error messages and helper texts must be linked using `aria-describedby="<id>-error <id>-help"`.
3. Invalid inputs must receive `aria-invalid="true"`.
4. Required inputs must receive `aria-required="true"`.
5. Focus rings must never be disabled (`outline: none` without replacement is forbidden).

---

## 2. Text Input (`Input.tsx`)

### 2.1 Anatomy
```
[Label]  *required
┌──────────────────────────────────────────────────────────┐
│ [Left Icon]  Input value text                [Clear/Eye] │
└──────────────────────────────────────────────────────────┘
[Helper or Error Message]
```

### 2.2 States & Visual Tokens

| State | Styling Classes | Notes |
|---|---|---|
| **Default** | `bg-[#1A1C18] border border-[#2A2E28] text-white rounded-xl px-4 py-3 text-sm` | Rest state |
| **Focus** | `border-[#92CC64] ring-2 ring-[#92CC64]/20 outline-none` | High-contrast focus state |
| **Hover** | `border-[#3A4038]` | Subtle surface lift |
| **Error** | `border-red-500 ring-2 ring-red-500/20 text-white` | Accompanied by error message |
| **Disabled** | `bg-white/5 border-white/10 opacity-50 cursor-not-allowed` | User cannot interact |

---

## 3. Textarea (`Textarea.tsx`)
- Same base styles as `Input`, but with `min-h-[120px] resize-y`.
- Character counter optionally rendered at bottom right (`420 / 1000 characters`).

---

## 4. Contact Form Blueprint (`ContactForm.tsx`)

### Fields
1. **Name:** `type="text"`, autocomplete `name`, required.
2. **Email:** `type="email"`, autocomplete `email`, required.
3. **Project URL / Company:** `type="url"`, optional.
4. **Scope / Objectives:** `Textarea`, min 50 characters, required.
5. **Timeline / Budget:** `Select` dropdown with defined ranges.

### Submission Lifecycle
```mermaid
stateDiagram-v2
  [*] --> Idle: Form loaded
  Idle --> Validating: User clicks Submit
  Validating --> Invalid: Field errors present
  Invalid --> Idle: User edits field
  Validating --> Submitting: Validation passes
  Submitting --> Success: 200 OK from API
  Submitting --> Error: 4xx/5xx API error
  Error --> Idle: User clicks Try Again
  Success --> [*]: Confirmation message displayed
```

---

## 5. Security & Anti-Abuse (Client-Side)
- Include a hidden honeypot field (`<input type="text" name="company_website_hp" style="display:none" tabIndex="-1" autoComplete="off" />`).
- Rate limiting protection: Disable submit button for 3 seconds post-submission to prevent accidental double-clicks.
