# Metadata and Structured Data Specification (Schema.org)

**Last verified:** 2026-11-14

## 1. Metadata Generation Patterns

| Page Type | Title Pattern | Description Pattern |
|---|---|---|
| **Root Homepage (FR)** | `Consultant SEO au Maroc \| Yassine Chouraichi` | `Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.` |
| **Root Homepage (EN)** | `SEO Consultant \| Yassine Chouraichi` | `Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.` |
| **Service Mother (FR)** | `[Service Name] au Maroc \| [Value Proposition] · Y.CHOURAICHI` | `[Action-driven promise]. [Technical capabilities]. [Call to action].` |
| **Service Mother (EN)** | `[Service Name] Services \| [Value Proposition] · Y.CHOURAICHI` | `[Action-driven promise]. [Technical capabilities]. [Call to action].` |
| **Pricing Hub (FR)** | `Tarifs SEO au Maroc \| Forfaits Dès 1 500 DH · Y.CHOURAICHI` | `Tarifs transparents pour votre référencement naturel au Maroc. Formules d'accompagnement dimensionnées pour votre retour sur investissement.` |
| **Articles / Guides** | `[Guide Title] (Guide 2026) \| Yassine Chouraichi` | `[Summary of problem solved]. Découvrez notre méthodologie pas-à-pas pour [outcome].` |

## 2. Authoritative JSON-LD Schema Graphs

### 2.1 The Core Root Graph (`Person` + `WebSite` + `WebPage`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://www.yassinechouraichi.com/#person",
      "name": "Yassine CHOURAICHI",
      "jobTitle": "SEO Specialist & Web Developer",
      "description": "Consultant SEO et développeur web accompagnant les entreprises au Maroc et à l'international.",
      "url": "https://www.yassinechouraichi.com/",
      "knowsAbout": [
        "Search Engine Optimization (SEO)",
        "Technical SEO",
        "Web Development",
        "E-commerce SEO",
        "Local SEO",
        "Core Web Vitals",
        "Information Architecture"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://www.yassinechouraichi.com/#website",
      "name": "Yassine Chouraichi Portfolio",
      "url": "https://www.yassinechouraichi.com/",
      "inLanguage": ["fr", "en"]
    },
    {
      "@type": "WebPage",
      "@id": "https://www.yassinechouraichi.com/#webpage",
      "url": "https://www.yassinechouraichi.com/",
      "name": "Consultant SEO au Maroc | Yassine Chouraichi",
      "isPartOf": { "@id": "https://www.yassinechouraichi.com/#website" },
      "about": { "@id": "https://www.yassinechouraichi.com/#person" },
      "inLanguage": "fr"
    }
  ]
}
```

### 2.2 The Service Graph (`Service` + `BreadcrumbList` + `FAQPage`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": "https://www.yassinechouraichi.com/seo/referencement-technique#service",
      "name": "Audit et Optimisation SEO Technique",
      "provider": { "@id": "https://www.yassinechouraichi.com/#person" },
      "serviceType": "Technical Search Engine Optimization",
      "description": "Optimisation avancée du crawl budget, de l'indexabilité, des Core Web Vitals et du rendu JavaScript.",
      "areaServed": [
        { "@type": "Country", "name": "Morocco" },
        { "@type": "Country", "name": "France" },
        { "@type": "Country", "name": "United States" }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.yassinechouraichi.com/seo/referencement-technique#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://www.yassinechouraichi.com/" },
        { "@type": "ListItem", "position": 2, "name": "Services SEO", "item": "https://www.yassinechouraichi.com/seo/" },
        { "@type": "ListItem", "position": 3, "name": "SEO Technique", "item": "https://www.yassinechouraichi.com/seo/referencement-technique" }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.yassinechouraichi.com/seo/referencement-technique#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Pourquoi la vitesse de chargement impacte-t-elle le SEO ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Google utilise les Core Web Vitals (LCP, INP, CLS) comme signal officiel de classement."
          }
        }
      ]
    }
  ]
}
```
