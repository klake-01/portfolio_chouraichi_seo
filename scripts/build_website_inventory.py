import os
import openpyxl
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter

SRC_INVENTORY = r"C:\Users\HP\Desktop\portfolio_version_2\docs\seo_implementation\website_inventory.xlsx"
DEST_INVENTORY = r"C:\Users\HP\Desktop\portfolio_version_2\docs\seo_implementation\website_inventory.xlsx"

# Color Palette
# SEO Silo: Fresh Mint / Light Herb (#E2F0D9 fill, #276A3C text, #A9D18E border)
SEO_FILL = PatternFill(start_color="E2F0D9", end_color="E2F0D9", fill_type="solid")
SEO_HEADER_FILL = PatternFill(start_color="385723", end_color="385723", fill_type="solid")
SEO_HEADER_FONT = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
SEO_TEXT_COLOR = "276A3C"

# Web Dev Silo: Clean Ice Blue / Tech Azure (#DDEBF7 fill, #1F4E78 text, #9BC2E6 border)
WEB_FILL = PatternFill(start_color="DDEBF7", end_color="DDEBF7", fill_type="solid")
WEB_HEADER_FILL = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
WEB_HEADER_FONT = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")
WEB_TEXT_COLOR = "1F4E78"

# Homepage / Core: Warm Muted Gold / Slate (#FFF2CC fill, #7F6000 text)
CORE_FILL = PatternFill(start_color="FFF2CC", end_color="FFF2CC", fill_type="solid")
CORE_HEADER_FILL = PatternFill(start_color="7F6000", end_color="7F6000", fill_type="solid")
CORE_HEADER_FONT = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")

# Standard Styles
FONT_REGULAR = Font(name="Segoe UI", size=9)
FONT_BOLD = Font(name="Segoe UI", size=9, bold=True)
HEADER_FILL_DEFAULT = PatternFill(start_color="2C3E50", end_color="2C3E50", fill_type="solid")
HEADER_FONT_DEFAULT = Font(name="Segoe UI", size=10, bold=True, color="FFFFFF")

THIN_BORDER = Border(
    left=Side(style='thin', color='D9D9D9'),
    right=Side(style='thin', color='D9D9D9'),
    top=Side(style='thin', color='D9D9D9'),
    bottom=Side(style='thin', color='D9D9D9')
)

ALIGN_LEFT = Alignment(horizontal='left', vertical='center', wrap_text=True)
ALIGN_CENTER = Alignment(horizontal='center', vertical='center')

def auto_fit(ws):
    for col in ws.columns:
        max_len = 0
        col_letter = get_column_letter(col[0].column)
        for cell in col:
            val = cell.value
            if val is not None:
                lines = str(val).split('\n')
                line_max = max(len(l) for l in lines)
                if line_max > max_len:
                    max_len = line_max
        adjusted_width = min(max(max_len + 3, 12), 65)
        ws.column_dimensions[col_letter].width = adjusted_width

# Mother pages definitions
PAGES_OVERVIEW = [
    # Core Homepage
    ("PAGE-001", "Core Brand", "Homepage (French Morocco)", "Root Homepage", "/", "https://www.yassinechouraichi.com/", "—", "fr-MA / fr", "Morocco (National)", "Indexable", "Commercial / Hire Consultant", "P1", "consultant SEO Maroc"),
    ("PAGE-002", "Core Brand", "Homepage (English International)", "Localized Homepage", "/en/", "https://www.yassinechouraichi.com/en/", "https://www.yassinechouraichi.com/", "en", "Europe & International", "Indexable", "Commercial / Hire Specialist", "P1", "SEO consultant"),
    
    # SEO Silo (10 Mother Pages)
    ("SEO-001", "SEO Architecture", "SEO Strategy & Consulting Hub", "Mother page", "/seo/", "https://www.yassinechouraichi.com/fr/seo/", "—", "fr", "Morocco & Francophone", "Indexable", "Commercial", "P1", "expert SEO Maroc"),
    ("SEO-002", "SEO Architecture", "Local SEO Services in Morocco", "Mother page", "/seo/local-seo/", "https://www.yassinechouraichi.com/fr/seo/local-seo/", "/seo/", "fr", "Morocco (Regional / Local)", "Indexable", "Commercial", "P1", "SEO local Maroc"),
    ("SEO-003", "SEO Architecture", "Technical SEO Services", "Mother page", "/seo/technical-seo/", "https://www.yassinechouraichi.com/fr/seo/technical-seo/", "/seo/", "fr", "Morocco & International", "Indexable", "Commercial", "P1", "SEO technique"),
    ("SEO-004", "SEO Architecture", "SEO Audit Services", "Mother page", "/seo/seo-audit/", "https://www.yassinechouraichi.com/fr/seo/seo-audit/", "/seo/", "fr", "Morocco & International", "Indexable", "Commercial / Audit", "P1", "audit SEO Maroc"),
    ("SEO-005", "SEO Architecture", "E-commerce SEO Services", "Mother page", "/seo/ecommerce-seo/", "https://www.yassinechouraichi.com/fr/seo/ecommerce-seo/", "/seo/", "fr", "Morocco & Retail", "Indexable", "Commercial", "P1", "SEO e-commerce Maroc"),
    ("SEO-006", "SEO Architecture", "International SEO Services", "Mother page", "/seo/international-seo/", "https://www.yassinechouraichi.com/fr/seo/international-seo/", "/seo/", "fr", "International / Multilingual", "Indexable", "Commercial", "P1", "SEO international"),
    ("SEO-007", "SEO Architecture", "Keyword Research and Content SEO", "Mother page", "/seo/keyword-research-content/", "https://www.yassinechouraichi.com/fr/seo/keyword-research-content/", "/seo/", "fr", "Morocco & International", "Indexable", "Commercial / Content", "P1", "recherche de mots-clés SEO"),
    ("SEO-008", "SEO Architecture", "GEO and AI Search Optimization", "Mother page", "/seo/geo-ai-search/", "https://www.yassinechouraichi.com/fr/seo/geo-ai-search/", "/seo/", "fr", "Global / AI Search Engines", "Indexable", "Commercial / Innovation", "P1", "GEO AEO référencement IA"),
    ("SEO-009", "SEO Architecture", "SEO Consulting and Pricing", "Mother page", "/seo/consulting-pricing/", "https://www.yassinechouraichi.com/fr/seo/consulting-pricing/", "/seo/", "fr", "Morocco (B2B)", "Indexable", "Commercial / Pricing", "P1", "tarifs SEO Maroc"),
    ("SEO-010", "SEO Architecture", "SEO for Businesses in Morocco", "Mother page", "/seo/seo-maroc/", "https://www.yassinechouraichi.com/fr/seo/seo-maroc/", "/seo/", "fr", "Morocco (PME / Enterprises)", "Indexable", "Commercial / Market", "P1", "référencement naturel Maroc"),
    
    # Web Dev Silo (10 Mother Pages)
    ("WEB-001", "Web Development Architecture", "Website Design and Development", "Mother page", "/web-development/", "https://www.yassinechouraichi.com/fr/web-development/", "—", "fr", "Morocco & Francophone", "Indexable", "Commercial", "P1", "création de site web Maroc"),
    ("WEB-002", "Web Development Architecture", "Custom Web Development", "Mother page", "/web-development/custom-development/", "https://www.yassinechouraichi.com/fr/web-development/custom-development/", "/web-development/", "fr", "Morocco & International", "Indexable", "Commercial / Custom Tech", "P1", "développement web sur mesure"),
    ("WEB-003", "Web Development Architecture", "E-commerce Website Development", "Mother page", "/web-development/ecommerce/", "https://www.yassinechouraichi.com/fr/web-development/ecommerce/", "/web-development/", "fr", "Morocco (Retail / D2C)", "Indexable", "Commercial / E-shop", "P1", "création site e-commerce Maroc"),
    ("WEB-004", "Web Development Architecture", "Web Application Development", "Mother page", "/web-development/web-applications/", "https://www.yassinechouraichi.com/fr/web-development/web-applications/", "/web-development/", "fr", "Morocco & SaaS / B2B", "Indexable", "Commercial / Web Apps", "P1", "développement application web React"),
    ("WEB-005", "Web Development Architecture", "Mobile App Development", "Mother page", "/web-development/mobile-apps/", "https://www.yassinechouraichi.com/fr/web-development/mobile-apps/", "/web-development/", "fr", "Morocco & International", "Indexable", "Commercial / Mobile", "P1", "développement application mobile"),
    ("WEB-006", "Web Development Architecture", "WordPress Development", "Mother page", "/web-development/wordpress/", "https://www.yassinechouraichi.com/fr/web-development/wordpress/", "/web-development/", "fr", "PME & Content Brands", "Indexable", "Commercial / WordPress", "P1", "développement WordPress sur mesure"),
    ("WEB-007", "Web Development Architecture", "UX/UI Design Services", "Mother page", "/web-development/ux-ui-design/", "https://www.yassinechouraichi.com/fr/web-development/ux-ui-design/", "/web-development/", "fr", "Startups & Enterprises", "Indexable", "Commercial / Product UX", "P1", "conception UX UI design"),
    ("WEB-008", "Web Development Architecture", "Website Maintenance and Performance", "Mother page", "/web-development/maintenance-performance/", "https://www.yassinechouraichi.com/fr/web-development/maintenance-performance/", "/web-development/", "fr", "Morocco & International", "Indexable", "Commercial / Retainer", "P1", "maintenance site web et performance"),
    ("WEB-009", "Web Development Architecture", "Website Redesign Services", "Mother page", "/web-development/website-redesign/", "https://www.yassinechouraichi.com/fr/web-development/website-redesign/", "/web-development/", "fr", "Established Websites", "Indexable", "Commercial / Migration", "P1", "refonte de site web SEO"),
    ("WEB-010", "Web Development Architecture", "Website Development Pricing", "Mother page", "/web-development/pricing/", "https://www.yassinechouraichi.com/fr/web-development/pricing/", "/web-development/", "fr", "Morocco (B2B)", "Indexable", "Commercial / Pricing", "P1", "tarif création site web Maroc"),
]

METADATA_ROWS = [
    # Core Homepage
    ("PAGE-001", "Core Brand", "fr-MA / fr", "/", "https://www.yassinechouraichi.com/", "Consultant SEO au Maroc | Yassine Chouraichi", 44, "Yassine Chouraichi, consultant SEO au Maroc. Améliorez votre visibilité sur Google, attirez des visiteurs qualifiés et développez votre activité.", 144, "J’aide les entreprises à gagner en visibilité sur Google et à attirer des clients qualifiés.", "fr-MA -> /?lang=fr, x-default -> /", "Person, WebSite, WebPage", "Index, Follow"),
    ("PAGE-002", "Core Brand", "en", "/en/", "https://www.yassinechouraichi.com/en/", "SEO Consultant | Yassine Chouraichi", 35, "Work with Yassine Chouraichi to improve search visibility, attract qualified organic traffic and build a stronger online presence.", 128, "I help businesses grow their search visibility and attract qualified customers.", "en -> /en/, x-default -> /", "WebPage", "Index, Follow"),
    
    # SEO Silo
    ("SEO-001", "SEO Architecture", "fr", "/seo/", "https://www.yassinechouraichi.com/fr/seo/", "Expert SEO au Maroc | Stratégie Google · Y.CHOURAICHI", 53, "Accompagnement stratégique SEO au Maroc par Yassine Chouraichi. Déployez un référencement sur mesure pour dominer les résultats de recherche Google.", 151, "Développez votre acquisition organique avec un accompagnement SEO stratégique sur mesure.", "fr -> /fr/seo/, en -> /en/seo/", "ProfessionalService, Service, WebPage", "Index, Follow"),
    ("SEO-002", "SEO Architecture", "fr", "/seo/local-seo/", "https://www.yassinechouraichi.com/fr/seo/local-seo/", "SEO Local au Maroc | Google Business Profile · Y.CHOURAICHI", 58, "Optimisez votre visibilité locale au Maroc sur Google Maps et dans les recherches de proximité. Attirez des clients dans votre zone de chalandise.", 147, "Captez les clients de votre région grâce à un référencement local performant sur Google.", "fr -> /fr/seo/local-seo/, en -> /en/seo/local-seo/", "Service, LocalBusiness, WebPage", "Index, Follow"),
    ("SEO-003", "SEO Architecture", "fr", "/seo/technical-seo/", "https://www.yassinechouraichi.com/fr/seo/technical-seo/", "SEO Technique & Performance Web | Audit · Y.CHOURAICHI", 54, "Éliminez les blocages techniques qui freinent Googlebot. Optimisation du crawl budget, de l indexabilité, des Core Web Vitals et du rendu JavaScript.", 151, "Optimisez l’architecture technique et la vitesse de votre site pour une indexation parfaite.", "fr -> /fr/seo/technical-seo/, en -> /en/seo/technical-seo/", "Service, WebPage", "Index, Follow"),
    ("SEO-004", "SEO Architecture", "fr", "/seo/seo-audit/", "https://www.yassinechouraichi.com/fr/seo/seo-audit/", "Audit SEO au Maroc | Diagnostic & Plan · Y.CHOURAICHI", 53, "Audit SEO approfondi de votre site web par Yassine Chouraichi. Diagnostic technique, sémantique et concurrentiel avec feuille de route opérationnelle.", 151, "Identifiez les opportunités inexploitées et levez les freins techniques de votre site web.", "fr -> /fr/seo/seo-audit/, en -> /en/seo/seo-audit/", "Service, WebPage", "Index, Follow"),
    ("SEO-005", "SEO Architecture", "fr", "/seo/ecommerce-seo/", "https://www.yassinechouraichi.com/fr/seo/ecommerce-seo/", "SEO E-commerce au Maroc | Visibilité Boutique · Y.CHOURAICHI", 59, "Générez plus de ventes en ligne grâce à un référencement e-commerce optimisé. Gestion du crawl des filtres, balisage Schema et positionnement des catégories.", 158, "Multipliez les ventes de votre boutique en ligne avec une stratégie SEO e-commerce éprouvée.", "fr -> /fr/seo/ecommerce-seo/, en -> /en/seo/ecommerce-seo/", "Service, WebPage", "Index, Follow"),
    ("SEO-006", "SEO Architecture", "fr", "/seo/international-seo/", "https://www.yassinechouraichi.com/fr/seo/international-seo/", "SEO International & Multilingue | Hreflang · Y.CHOURAICHI", 56, "Développez votre audience sur les marchés étrangers. Déploiement rigoureux des balises hreflang, architecture multi-pays et ciblage sémantique localisé.", 153, "Conquérez de nouveaux marchés à l’international avec une architecture SEO multilingue sans faille.", "fr -> /fr/seo/international-seo/, en -> /en/seo/international-seo/", "Service, WebPage", "Index, Follow"),
    ("SEO-007", "SEO Architecture", "fr", "/seo/keyword-research-content/", "https://www.yassinechouraichi.com/fr/seo/keyword-research-content/", "Recherche de Mots-Clés & Contenu SEO · Y.CHOURAICHI", 51, "Ciblez les requêtes à fort potentiel de conversion. Cartographie sémantique complète, analyse de l intention d achat et cocons sémantiques interconnectés.", 155, "Structurez vos contenus autour des intentions réelles de vos futurs clients.", "fr -> /fr/seo/keyword-research-content/, en -> /en/seo/keyword-research-content/", "Service, WebPage", "Index, Follow"),
    ("SEO-008", "SEO Architecture", "fr", "/seo/geo-ai-search/", "https://www.yassinechouraichi.com/fr/seo/geo-ai-search/", "GEO & AEO | Référencement Moteurs IA & Search · Y.CHOURAICHI", 59, "Positionnez votre marque dans les réponses des moteurs d intelligence artificielle : ChatGPT, Perplexity et Google AI Overviews. Visibilité d avenir.", 150, "Faites recommander votre entreprise par les moteurs de recherche à intelligence artificielle.", "fr -> /fr/seo/geo-ai-search/, en -> /en/seo/geo-ai-search/", "Service, WebPage", "Index, Follow"),
    ("SEO-009", "SEO Architecture", "fr", "/seo/consulting-pricing/", "https://www.yassinechouraichi.com/fr/seo/consulting-pricing/", "Tarifs SEO au Maroc | Devis Référencement · Y.CHOURAICHI", 56, "Découvrez les formules et tarifs d accompagnement SEO au Maroc par Yassine Chouraichi. Prestations transparentes, devis clair et retour sur investissement.", 155, "Des formules d’accompagnement SEO transparentes et dimensionnées pour votre retour sur investissement.", "fr -> /fr/seo/consulting-pricing/, en -> /en/seo/consulting-pricing/", "Service, PriceSpecification, WebPage", "Index, Follow"),
    ("SEO-010", "SEO Architecture", "fr", "/seo/seo-maroc/", "https://www.yassinechouraichi.com/fr/seo/seo-maroc/", "Référencement Naturel au Maroc | PME & B2B · Y.CHOURAICHI", 56, "Référencement naturel dédié aux entreprises et PME au Maroc. Développez une présence pérenne sur Google face aux concurrents de votre secteur d activité.", 153, "Accélérez la croissance de votre entreprise au Maroc grâce au référencement naturel sur Google.", "fr -> /fr/seo/seo-maroc/, en -> /en/seo/seo-maroc/", "Service, WebPage", "Index, Follow"),

    # Web Dev Silo
    ("WEB-001", "Web Development Architecture", "fr", "/web-development/", "https://www.yassinechouraichi.com/fr/web-development/", "Création de Site Web au Maroc | Design & Code · Y.CHOURAICHI", 59, "Création de sites web professionnels au Maroc par Yassine Chouraichi. Design ergonomique, vitesse de chargement instantanée et optimisation SEO native.", 152, "Donnez vie à un site web rapide, élégant et pensé pour convertir vos visiteurs en clients.", "fr -> /fr/web-development/, en -> /en/web-development/", "ProfessionalService, Service, WebPage", "Index, Follow"),
    ("WEB-002", "Web Development Architecture", "fr", "/web-development/custom-development/", "https://www.yassinechouraichi.com/fr/web-development/custom-development/", "Développement Web sur Mesure | React & Code · Y.CHOURAICHI", 57, "Développement web sur mesure pour projets à forte valeur ajoutée. Architectures React et TypeScript robustes, interfaces fluides et intégrations API fiables.", 157, "Concevez des plateformes web sur mesure parfaitement adaptées à vos processus d’entreprise.", "fr -> /fr/web-development/custom-development/, en -> /en/web-development/custom-development/", "Service, WebPage", "Index, Follow"),
    ("WEB-003", "Web Development Architecture", "fr", "/web-development/ecommerce/", "https://www.yassinechouraichi.com/fr/web-development/ecommerce/", "Création Site E-commerce Maroc | Boutique · Y.CHOURAICHI", 56, "Création de boutiques en ligne performantes au Maroc. Intégration de passerelles de paiement sécurisées (CMI), catalogue fluide et expérience d achat optimale.", 160, "Lancez une boutique en ligne performante avec une expérience d’achat fluide et sécurisée.", "fr -> /fr/web-development/ecommerce/, en -> /en/web-development/ecommerce/", "Service, WebPage", "Index, Follow"),
    ("WEB-004", "Web Development Architecture", "fr", "/web-development/web-applications/", "https://www.yassinechouraichi.com/fr/web-development/web-applications/", "Développement Application Web | React & Cloud · Y.CHOURAICHI", 59, "Développement d applications web professionnelles et SaaS en React et TypeScript. Tableaux de bord intuitifs, portails clients sécurisés et haute performance.", 160, "Bâtissez des applications web réactives, évolutives et agréables pour vos utilisateurs.", "fr -> /fr/web-development/web-applications/, en -> /en/web-development/web-applications/", "Service, WebPage", "Index, Follow"),
    ("WEB-005", "Web Development Architecture", "fr", "/web-development/mobile-apps/", "https://www.yassinechouraichi.com/fr/web-development/mobile-apps/", "Développement Application Mobile · Y.CHOURAICHI", 47, "Développement d applications mobiles cross-platform pour iOS et Android. Conception ergonomique, synchronisation API temps réel et fluidité native.", 148, "Offrez à vos utilisateurs une expérience mobile intuitive et performante sur iOS et Android.", "fr -> /fr/web-development/mobile-apps/, en -> /en/web-development/mobile-apps/", "Service, WebPage", "Index, Follow"),
    ("WEB-006", "Web Development Architecture", "fr", "/web-development/wordpress/", "https://www.yassinechouraichi.com/fr/web-development/wordpress/", "Développement WordPress sur Mesure · Y.CHOURAICHI", 49, "Développement WordPress sur mesure sans constructeur lourd. Thèmes légers, sécurité renforcée, temps de chargement ultra-rapides et autonomie éditoriale.", 154, "Profitez de la puissance de WordPress avec un thème sur mesure, léger et parfaitement sécurisé.", "fr -> /fr/web-development/wordpress/, en -> /en/web-development/wordpress/", "Service, WebPage", "Index, Follow"),
    ("WEB-007", "Web Development Architecture", "fr", "/web-development/ux-ui-design/", "https://www.yassinechouraichi.com/fr/web-development/ux-ui-design/", "UX/UI Design & Ergonomie Web | Interfaces · Y.CHOURAICHI", 55, "Conception d interfaces web centrées sur l utilisateur. Recherche UX, wireframing, design system complet sous Figma et prototypes interactifs engageants.", 153, "Créez des parcours utilisateurs fluides et des interfaces visuellement remarquables.", "fr -> /fr/web-development/ux-ui-design/, en -> /en/web-development/ux-ui-design/", "Service, WebPage", "Index, Follow"),
    ("WEB-008", "Web Development Architecture", "fr", "/web-development/maintenance-performance/", "https://www.yassinechouraichi.com/fr/web-development/maintenance-performance/", "Maintenance Site Web & Vitesse | Sécurité · Y.CHOURAICHI", 55, "Garantissez la sécurité, la disponibilité et la vitesse de votre site web. Forfaits de maintenance proactive, surveillance continue et sauvegardes régulières.", 159, "Maintenez votre site internet sécurisé, disponible et rapide en toutes circonstances.", "fr -> /fr/web-development/maintenance-performance/, en -> /en/web-development/maintenance-performance/", "Service, WebPage", "Index, Follow"),
    ("WEB-009", "Web Development Architecture", "fr", "/web-development/website-redesign/", "https://www.yassinechouraichi.com/fr/web-development/website-redesign/", "Refonte de Site Web & Migration SEO · Y.CHOURAICHI", 50, "Modernisez votre site web tout en protégeant vos positions Google. Refonte graphique, refactorisation technique et plan rigoureux de redirections 301.", 151, "Modernisez l’image et les performances de votre site web sans risquer vos acquis sur Google.", "fr -> /fr/web-development/website-redesign/, en -> /en/web-development/website-redesign/", "Service, WebPage", "Index, Follow"),
    ("WEB-010", "Web Development Architecture", "fr", "/web-development/pricing/", "https://www.yassinechouraichi.com/fr/web-development/pricing/", "Tarif Création de Site Web Maroc | Devis · Y.CHOURAICHI", 55, "Consultez les tarifs et conditions pour la création ou la refonte de votre site web au Maroc. Estimations claires, méthodologie agile et devis sur mesure.", 155, "Des tarifs clairs et des devis transparents pour la concrétisation de vos projets web.", "fr -> /fr/web-development/pricing/, en -> /en/web-development/pricing/", "Service, PriceSpecification, WebPage", "Index, Follow"),
]

# Comprehensive Keyword Inventory: Each page owns its PRIMARY and 3-5 unique SECONDARY keywords
KEYWORDS_DATA = [
    # Homepage FR
    ("KW-001", "PAGE-001", "Core Brand", "Primary", "consultant SEO Maroc", "Consultant SEO au Maroc pour entreprises ambitieuses", "Commercial / Hire", "High (8,100 national cluster)", "P1", "Hero, Introduction, Contact", "Page-level primary owner. No other page can target as primary."),
    ("KW-002", "PAGE-001", "Core Brand", "Secondary", "expert référencement Maroc", "Expert référencement naturel au Maroc", "Commercial", "High (2,400)", "P1", "Trust Strip, Services", "Secondary context only."),
    ("KW-003", "PAGE-001", "Core Brand", "Secondary", "consultant SEO freelance Casablanca", "Consultant SEO indépendant à Casablanca", "Commercial", "Medium (720)", "P1", "Introduction, Footer", "Secondary context only."),
    ("KW-004", "PAGE-001", "Core Brand", "Secondary", "stratégie visibilité Google", "Stratégie de visibilité sur les moteurs de recherche", "Commercial", "Medium (590)", "P1", "Hero, FAQ", "Secondary context only."),

    # Homepage EN
    ("KW-005", "PAGE-002", "Core Brand", "Primary", "SEO consultant", "Senior SEO consultant and web engineering specialist", "Commercial", "High (International)", "P1", "Hero EN, Intro EN", "International English primary owner."),
    ("KW-006", "PAGE-002", "Core Brand", "Secondary", "international SEO specialist", "Independent international search consultant", "Commercial", "Medium", "P1", "Services EN", "Secondary context only."),
    ("KW-007", "PAGE-002", "Core Brand", "Secondary", "organic search growth", "Organic visibility and search performance partner", "Commercial", "Medium", "P1", "Results EN", "Secondary context only."),

    # SEO-001 (SEO Hub)
    ("KW-010", "SEO-001", "SEO Architecture", "Primary", "expert SEO Maroc", "Expertise et conseil stratégique en référencement au Maroc", "Commercial", "High (2,400)", "P1", "/seo/", "Sole primary owner for full-service SEO hub."),
    ("KW-011", "SEO-001", "SEO Architecture", "Secondary", "accompagnement SEO personnalisé", "Accompagnement SEO direct sans sous-traitance", "Commercial", "Medium (320)", "P1", "/seo/ - Pillars", "Unique to SEO-001."),
    ("KW-012", "SEO-001", "SEO Architecture", "Secondary", "conseil référencement naturel", "Conseil expert en acquisition de trafic organique", "Commercial", "Medium (480)", "P1", "/seo/ - Methodology", "Unique to SEO-001."),
    ("KW-013", "SEO-001", "SEO Architecture", "Secondary", "agence SEO alternative Maroc", "Alternative agile et technique aux agences SEO traditionnelles", "Commercial", "Medium (210)", "P1", "/seo/ - Positioning", "Unique to SEO-001."),

    # SEO-002 (Local SEO)
    ("KW-020", "SEO-002", "SEO Architecture", "Primary", "SEO local Maroc", "Référencement local et visibilité géographique au Maroc", "Commercial", "High (2,900 cluster)", "P1", "/seo/local-seo/", "Sole primary owner for local search."),
    ("KW-021", "SEO-002", "SEO Architecture", "Secondary", "optimisation Google Business Profile", "Gestion et optimisation de fiche d'établissement Google", "Commercial / Local", "High (1,900)", "P1", "/seo/local-seo/ - Deliverables", "Unique to SEO-002."),
    ("KW-022", "SEO-002", "SEO Architecture", "Secondary", "pack local Google Maroc", "Apparition dans le pack local Google Maps", "Commercial / Local", "Medium (390)", "P1", "/seo/local-seo/ - Strategy", "Unique to SEO-002."),
    ("KW-023", "SEO-002", "SEO Architecture", "Secondary", "visibilité locale Casablanca", "Référencement ciblé pour entreprises à Casablanca et régions", "Commercial / Local", "Medium (260)", "P1", "/seo/local-seo/ - Regions", "Unique to SEO-002."),

    # SEO-003 (Technical SEO)
    ("KW-030", "SEO-003", "SEO Architecture", "Primary", "SEO technique", "Optimisation technique avancée pour moteurs de recherche", "Commercial / Technical", "High (1,000)", "P1", "/seo/technical-seo/", "Sole primary owner for technical SEO."),
    ("KW-031", "SEO-003", "SEO Architecture", "Secondary", "optimisation crawl budget", "Gestion de l'exploration des bots et réduction du gaspillage de crawl", "Technical", "Medium (210)", "P1", "/seo/technical-seo/ - Core", "Unique to SEO-003."),
    ("KW-032", "SEO-003", "SEO Architecture", "Secondary", "résolution indexation Googlebot", "Diagnostic des pages exclues et couverture de recherche", "Technical", "Medium (320)", "P1", "/seo/technical-seo/ - Diagnosis", "Unique to SEO-003."),
    ("KW-033", "SEO-003", "SEO Architecture", "Secondary", "Core Web Vitals optimisation", "Amélioration des métriques LCP, INP, CLS pour Google", "Technical", "High (590)", "P1", "/seo/technical-seo/ - Performance", "Unique to SEO-003."),

    # SEO-004 (SEO Audit)
    ("KW-040", "SEO-004", "SEO Architecture", "Primary", "audit SEO Maroc", "Audit complet et diagnostic de performance référencement", "Commercial / Audit", "High (880)", "P1", "/seo/seo-audit/", "Sole primary owner for audit queries."),
    ("KW-041", "SEO-004", "SEO Architecture", "Secondary", "diagnostic référencement naturel", "Analyse sans complaisance des forces et faiblesses SEO", "Commercial / Diagnostic", "Medium (480)", "P1", "/seo/seo-audit/ - Scope", "Unique to SEO-004."),
    ("KW-042", "SEO-004", "SEO Architecture", "Secondary", "analyse technique site web", "Crawl profond Screaming Frog et analyse des logs", "Technical", "Medium (390)", "P1", "/seo/seo-audit/ - Methodology", "Unique to SEO-004."),
    ("KW-043", "SEO-004", "SEO Architecture", "Secondary", "plan d action SEO priorisé", "Feuille de route concrète classée par impact business", "Commercial", "Medium (260)", "P1", "/seo/seo-audit/ - Roadmap", "Unique to SEO-004."),

    # SEO-005 (E-commerce SEO)
    ("KW-050", "SEO-005", "SEO Architecture", "Primary", "SEO e-commerce Maroc", "Référencement naturel pour boutiques en ligne et sites marchands", "Commercial / Retail", "High (1,000 cluster)", "P1", "/seo/ecommerce-seo/", "Sole primary owner for ecommerce SEO."),
    ("KW-051", "SEO-005", "SEO Architecture", "Secondary", "référencement boutique en ligne", "Positionnement des catégories produits et guides d'achat", "Commercial / Retail", "High (720)", "P1", "/seo/ecommerce-seo/ - Strategy", "Unique to SEO-005."),
    ("KW-052", "SEO-005", "SEO Architecture", "Secondary", "navigation à facettes SEO", "Gestion canonique et noindex des filtres et variations", "Technical / Retail", "Medium (170)", "P1", "/seo/ecommerce-seo/ - Technical", "Unique to SEO-005."),
    ("KW-053", "SEO-005", "SEO Architecture", "Secondary", "balisage Schema Merchant", "Intégration Product, Offer, AggregateRating pour Google Shopping", "Technical", "Medium (210)", "P1", "/seo/ecommerce-seo/ - Schema", "Unique to SEO-005."),

    # SEO-006 (International SEO)
    ("KW-060", "SEO-006", "SEO Architecture", "Primary", "SEO international", "Stratégie de référencement multilingue et multi-pays", "Commercial / Global", "High (1,300)", "P1", "/seo/international-seo/", "Sole primary owner for international search."),
    ("KW-061", "SEO-006", "SEO Architecture", "Secondary", "implémentation balises hreflang", "Configuration technique des annotations réciproques x-default", "Technical", "High (480)", "P1", "/seo/international-seo/ - Setup", "Unique to SEO-006."),
    ("KW-062", "SEO-006", "SEO Architecture", "Secondary", "stratégie référencement multilingue", "Adaptation sémantique et culturelle par marché cible", "Commercial", "Medium (320)", "P1", "/seo/international-seo/ - Strategy", "Unique to SEO-006."),
    ("KW-063", "SEO-006", "SEO Architecture", "Secondary", "arborescence multi-pays", "Choix entre sous-domaines, répertoires /fr/ /en/ ou ccTLDs", "Technical", "Medium (210)", "P1", "/seo/international-seo/ - Architecture", "Unique to SEO-006."),

    # SEO-007 (Keyword Research & Content)
    ("KW-070", "SEO-007", "SEO Architecture", "Primary", "recherche de mots-clés SEO", "Identification et cartographie sémantique des requêtes d'achat", "Commercial / Strategy", "High (1,600)", "P1", "/seo/keyword-research-content/", "Sole primary owner for keyword & content strategy."),
    ("KW-071", "SEO-007", "SEO Architecture", "Secondary", "cocon sémantique et maillage", "Architecture en silos et maillage interne contextuel", "Strategy / Architecture", "High (720)", "P1", "/seo/keyword-research-content/ - Structure", "Unique to SEO-007."),
    ("KW-072", "SEO-007", "SEO Architecture", "Secondary", "analyse intention de recherche", "Alignement précis informationnel, commercial et transactionnel", "Strategy", "Medium (390)", "P1", "/seo/keyword-research-content/ - Intent", "Unique to SEO-007."),
    ("KW-073", "SEO-007", "SEO Architecture", "Secondary", "autorité thématique topical authority", "Couverture exhaustive d'une niche pour convaincre l'algorithme", "Strategy", "Medium (260)", "P1", "/seo/keyword-research-content/ - Authority", "Unique to SEO-007."),

    # SEO-008 (GEO & AI Search)
    ("KW-080", "SEO-008", "SEO Architecture", "Primary", "GEO AEO référencement IA", "Optimisation pour les moteurs de réponse et générateurs IA", "Commercial / Innovation", "High (Emerging / 880 cluster)", "P1", "/seo/geo-ai-search/", "Sole primary owner for AI search."),
    ("KW-081", "SEO-008", "SEO Architecture", "Secondary", "optimisation ChatGPT Search", "Stratégie de citation et de recommandation par les LLMs", "Innovation", "High (590)", "P1", "/seo/geo-ai-search/ - LLM", "Unique to SEO-008."),
    ("KW-082", "SEO-008", "SEO Architecture", "Secondary", "visibilité Perplexity AI", "Citations de sources autoritaires dans les réponses Perplexity", "Innovation", "Medium (320)", "P1", "/seo/geo-ai-search/ - Perplexity", "Unique to SEO-008."),
    ("KW-083", "SEO-008", "SEO Architecture", "Secondary", "Google AI Overviews citation", "Optimisation pour les blocs de synthèse IA au sommet des SERP", "Innovation", "High (480)", "P1", "/seo/geo-ai-search/ - Google AI", "Unique to SEO-008."),

    # SEO-009 (SEO Consulting & Pricing)
    ("KW-090", "SEO-009", "SEO Architecture", "Primary", "tarifs SEO Maroc", "Grille tarifaire, forfaits et prix du référencement naturel", "Commercial / Pricing", "High (720)", "P1", "/seo/consulting-pricing/", "Sole primary owner for SEO pricing."),
    ("KW-091", "SEO-009", "SEO Architecture", "Secondary", "prix référencement naturel", "Coût moyen d'une prestation SEO mensuelle au Maroc", "Commercial / Pricing", "High (880 cluster)", "P1", "/seo/consulting-pricing/ - Packages", "Unique to SEO-009."),
    ("KW-092", "SEO-009", "SEO Architecture", "Secondary", "devis accompagnement SEO", "Demande d'estimation budgétaire personnalisée", "Transactional", "Medium (260)", "P1", "/seo/consulting-pricing/ - Quote", "Unique to SEO-009."),
    ("KW-093", "SEO-009", "SEO Architecture", "Secondary", "forfait consultant SEO", "Modalités d'engagement au forfait ou au temps passé", "Commercial", "Medium (190)", "P1", "/seo/consulting-pricing/ - Terms", "Unique to SEO-009."),

    # SEO-010 (SEO for Businesses in Morocco)
    ("KW-100", "SEO-010", "SEO Architecture", "Primary", "référencement naturel Maroc", "Stratégie de référencement dédiée aux entreprises au Maroc", "Commercial / National", "High (2,920)", "P1", "/seo/seo-maroc/", "Sole primary owner for generic organic search queries."),
    ("KW-101", "SEO-010", "SEO Architecture", "Secondary", "visibilité entreprises marocaines", "Croissance digitale pour sociétés et PME sur le marché national", "Commercial", "Medium (320)", "P1", "/seo/seo-maroc/ - Business", "Unique to SEO-010."),
    ("KW-102", "SEO-010", "SEO Architecture", "Secondary", "positionnement Google PME Maroc", "Concurrencer les leaders de secteur sur les requêtes stratégiques", "Commercial", "Medium (260)", "P1", "/seo/seo-maroc/ - Competitive", "Unique to SEO-010."),
    ("KW-103", "SEO-010", "SEO Architecture", "Secondary", "acquisition clients web Maroc", "Transformation du trafic de recherche en opportunités réelles", "Commercial", "Medium (210)", "P1", "/seo/seo-maroc/ - ROI", "Unique to SEO-010."),

    # WEB-001 (Main Web Dev Hub)
    ("KW-200", "WEB-001", "Web Development Architecture", "Primary", "création de site web Maroc", "Conception et réalisation de sites web professionnels au Maroc", "Commercial", "High (5,400 cluster)", "P1", "/web-development/", "Sole primary owner for full website creation."),
    ("KW-201", "WEB-001", "Web Development Architecture", "Secondary", "conception site internet professionnel", "Design et développement de sites d'entreprise haut de gamme", "Commercial", "High (1,300)", "P1", "/web-development/ - Pillars", "Unique to WEB-001."),
    ("KW-202", "WEB-001", "Web Development Architecture", "Secondary", "développement web Casablanca", "Services de création web basés au Maroc pour entreprises", "Commercial / Local", "High (880)", "P1", "/web-development/ - Location", "Unique to WEB-001."),
    ("KW-203", "WEB-001", "Web Development Architecture", "Secondary", "site web moderne responsive", "Interfaces parfaitement fluides sur mobile, tablette et desktop", "Technical", "Medium (480)", "P1", "/web-development/ - Tech", "Unique to WEB-001."),

    # WEB-002 (Custom Development)
    ("KW-210", "WEB-002", "Web Development Architecture", "Primary", "développement web sur mesure", "Ingénierie logicielle et développement spécifique sans template", "Commercial / Tech", "High (1,600)", "P1", "/web-development/custom-development/", "Sole primary owner for custom dev."),
    ("KW-211", "WEB-002", "Web Development Architecture", "Secondary", "ingénierie logicielle web", "Architecture robuste pour plateformes à fortes exigences", "Technical", "Medium (320)", "P1", "/web-development/custom-development/ - Architecture", "Unique to WEB-002."),
    ("KW-212", "WEB-002", "Web Development Architecture", "Secondary", "intégration API et flux métiers", "Connexion ERP, CRM et services tiers sécurisés", "Technical", "Medium (260)", "P1", "/web-development/custom-development/ - Integrations", "Unique to WEB-002."),
    ("KW-213", "WEB-002", "Web Development Architecture", "Secondary", "développement architecture React", "Développement frontend moderne avec TypeScript et Tailwind", "Technical", "High (480)", "P1", "/web-development/custom-development/ - Stack", "Unique to WEB-002."),

    # WEB-003 (E-commerce Development)
    ("KW-220", "WEB-003", "Web Development Architecture", "Primary", "création site e-commerce Maroc", "Conception et mise en ligne de plateformes marchandes au Maroc", "Commercial / Retail", "High (1,900)", "P1", "/web-development/ecommerce/", "Sole primary owner for ecommerce store building."),
    ("KW-221", "WEB-003", "Web Development Architecture", "Secondary", "développement boutique en ligne", "Création de sites e-commerce orientés performance et conversion", "Commercial", "High (880)", "P1", "/web-development/ecommerce/ - Capabilities", "Unique to WEB-003."),
    ("KW-222", "WEB-003", "Web Development Architecture", "Secondary", "intégration paiement CMI Maroc", "Mise en place des passerelles de paiement bancaire marocain", "Technical", "High (590)", "P1", "/web-development/ecommerce/ - Payment", "Unique to WEB-003."),
    ("KW-223", "WEB-003", "Web Development Architecture", "Secondary", "tunnel de conversion e-commerce", "Optimisation du panier et du checkout pour maximiser les ventes", "CRO / UX", "Medium (320)", "P1", "/web-development/ecommerce/ - CRO", "Unique to WEB-003."),

    # WEB-004 (Web Applications)
    ("KW-230", "WEB-004", "Web Development Architecture", "Primary", "développement application web React", "Conception d'applications web complexes et portails SaaS", "Commercial / Tech", "High (880)", "P1", "/web-development/web-applications/", "Sole primary owner for web apps."),
    ("KW-231", "WEB-004", "Web Development Architecture", "Secondary", "conception dashboard interactif", "Interfaces de gestion de données dynamiques et réactives", "UX / Tech", "High (480)", "P1", "/web-development/web-applications/ - UI", "Unique to WEB-004."),
    ("KW-232", "WEB-004", "Web Development Architecture", "Secondary", "portail client sécurisé", "Espaces membres, authentification et gestion des permissions", "Technical", "Medium (320)", "P1", "/web-development/web-applications/ - Security", "Unique to WEB-004."),
    ("KW-233", "WEB-004", "Web Development Architecture", "Secondary", "application SaaS TypeScript", "Développement de logiciels en ligne scalable et maintenable", "Technical", "Medium (260)", "P1", "/web-development/web-applications/ - SaaS", "Unique to WEB-004."),

    # WEB-005 (Mobile Apps)
    ("KW-240", "WEB-005", "Web Development Architecture", "Primary", "développement application mobile", "Création d'applications mobiles pour smartphones iOS et Android", "Commercial / Mobile", "High (2,400)", "P1", "/web-development/mobile-apps/", "Sole primary owner for mobile applications."),
    ("KW-241", "WEB-005", "Web Development Architecture", "Secondary", "application mobile iOS Android", "Développement cross-platform React Native fluide", "Technical / Mobile", "High (1,000)", "P1", "/web-development/mobile-apps/ - Platform", "Unique to WEB-005."),
    ("KW-242", "WEB-005", "Web Development Architecture", "Secondary", "conception application smartphone", "UX mobile first adaptée aux habitudes tactiles des utilisateurs", "UX / Design", "Medium (390)", "P1", "/web-development/mobile-apps/ - UX", "Unique to WEB-005."),
    ("KW-243", "WEB-005", "Web Development Architecture", "Secondary", "interface mobile ergonomique", "Micro-interactions et animations 60 FPS sur smartphone", "Design / UX", "Medium (260)", "P1", "/web-development/mobile-apps/ - Interaction", "Unique to WEB-005."),

    # WEB-006 (WordPress Development)
    ("KW-250", "WEB-006", "Web Development Architecture", "Primary", "développement WordPress sur mesure", "Développement de thèmes et fonctionnalités WordPress légers", "Commercial / CMS", "High (880)", "P1", "/web-development/wordpress/", "Sole primary owner for WordPress development."),
    ("KW-251", "WEB-006", "Web Development Architecture", "Secondary", "création thème WordPress rapide", "Thèmes sans page builder lourd, codés pour un affichage instantané", "Technical", "Medium (320)", "P1", "/web-development/wordpress/ - Theme", "Unique to WEB-006."),
    ("KW-252", "WEB-006", "Web Development Architecture", "Secondary", "sécurisation CMS WordPress", "Protection contre les vulnérabilités et attaques courantes", "Security", "Medium (260)", "P1", "/web-development/wordpress/ - Security", "Unique to WEB-006."),
    ("KW-253", "WEB-006", "Web Development Architecture", "Secondary", "optimisation vitesse WordPress", "Score Core Web Vitals 90+ sur WordPress sans accumulation de plugins", "Performance", "High (480)", "P1", "/web-development/wordpress/ - Performance", "Unique to WEB-006."),

    # WEB-007 (UX/UI Design)
    ("KW-260", "WEB-007", "Web Development Architecture", "Primary", "conception UX UI design", "Conception centrée utilisateur et ergonomie visuelle de pointe", "Commercial / Design", "High (1,900)", "P1", "/web-development/ux-ui-design/", "Sole primary owner for UX/UI design."),
    ("KW-261", "WEB-007", "Web Development Architecture", "Secondary", "design d interface web moderne", "Graphisme épuré respectant les codes de marque et la clarté", "Design", "High (720)", "P1", "/web-development/ux-ui-design/ - UI", "Unique to WEB-007."),
    ("KW-262", "WEB-007", "Web Development Architecture", "Secondary", "création design system Figma", "Bibliothèque de composants réutilisables, tokens et typographie", "Design / System", "Medium (480)", "P1", "/web-development/ux-ui-design/ - System", "Unique to WEB-007."),
    ("KW-263", "WEB-007", "Web Development Architecture", "Secondary", "ergonomie parcours utilisateur", "Réduction des frictions cognitives pour maximiser la conversion", "UX / CRO", "Medium (320)", "P1", "/web-development/ux-ui-design/ - Journey", "Unique to WEB-007."),

    # WEB-008 (Website Maintenance & Performance)
    ("KW-270", "WEB-008", "Web Development Architecture", "Primary", "maintenance site web et performance", "Maintenance proactive, surveillance de sécurité et optimisation de vitesse", "Commercial / Retainer", "High (1,000 cluster)", "P1", "/web-development/maintenance-performance/", "Sole primary owner for maintenance."),
    ("KW-271", "WEB-008", "Web Development Architecture", "Secondary", "optimisation temps de chargement", "Accélération du chargement et respect des seuils Google Lighthouse", "Technical", "High (590)", "P1", "/web-development/maintenance-performance/ - Speed", "Unique to WEB-008."),
    ("KW-272", "WEB-008", "Web Development Architecture", "Secondary", "sauvegarde et sécurité site web", "Sauvegardes chiffrées automatisées et veille de vulnérabilités", "Security", "Medium (390)", "P1", "/web-development/maintenance-performance/ - Security", "Unique to WEB-008."),
    ("KW-273", "WEB-008", "Web Development Architecture", "Secondary", "monitoring disponibilité 24/7", "Surveillance continue de l'état des serveurs et alertes en direct", "Technical", "Medium (210)", "P1", "/web-development/maintenance-performance/ - Monitoring", "Unique to WEB-008."),

    # WEB-009 (Website Redesign)
    ("KW-280", "WEB-009", "Web Development Architecture", "Primary", "refonte de site web SEO", "Modernisation complète de site internet avec protection des acquis Google", "Commercial / Migration", "High (1,300 cluster)", "P1", "/web-development/website-redesign/", "Sole primary owner for website redesign."),
    ("KW-281", "WEB-009", "Web Development Architecture", "Secondary", "migration site sans perte de trafic", "Garantie de conservation du trafic organique et du positionnement", "Commercial / Technical", "High (480)", "P1", "/web-development/website-redesign/ - Migration", "Unique to WEB-009."),
    ("KW-282", "WEB-009", "Web Development Architecture", "Secondary", "plan de redirections 301 refonte", "Cartographie exhaustive des anciennes URLs vers les nouvelles cibles", "Technical", "Medium (320)", "P1", "/web-development/website-redesign/ - 301 Plan", "Unique to WEB-009."),
    ("KW-283", "WEB-009", "Web Development Architecture", "Secondary", "modernisation graphique internet", "Actualisation esthétique et responsive pour booster la crédibilité", "Design / CRO", "Medium (260)", "P1", "/web-development/website-redesign/ - Visuals", "Unique to WEB-009."),

    # WEB-010 (Website Development Pricing)
    ("KW-290", "WEB-010", "Web Development Architecture", "Primary", "tarif création site web Maroc", "Prix, coût et estimations budgétaires de création de site web", "Commercial / Pricing", "High (1,300)", "P1", "/web-development/pricing/", "Sole primary owner for web dev pricing."),
    ("KW-291", "WEB-010", "Web Development Architecture", "Secondary", "prix développement web Casablanca", "Barème tarifaire transparent pour prestations digitales au Maroc", "Commercial / Local", "High (590)", "P1", "/web-development/pricing/ - Market", "Unique to WEB-010."),
    ("KW-292", "WEB-010", "Web Development Architecture", "Secondary", "coût conception site vitrine", "Budget nécessaire pour la création d'un site vitrine haut de gamme", "Commercial", "Medium (480)", "P1", "/web-development/pricing/ - Vitrine", "Unique to WEB-010."),
    ("KW-293", "WEB-010", "Web Development Architecture", "Secondary", "devis site internet sur mesure", "Demande de chiffrage gratuit et personnalisé sous 48h", "Transactional", "Medium (390)", "P1", "/web-development/pricing/ - Quote", "Unique to WEB-010."),
]

# Competitor References Data
COMPETITOR_BENCHMARKS = [
    # SEO Silo
    ("SEO-001", "SEO Architecture", "SEO Strategy & Consulting Hub", "/seo/", "Rhillane (agence-seo-maroc), DigiSEO (agence-seo-maroc)", "Clear service packages, client logo proof, senior positioning, FAQ section", "Generic marketing copy, lacks deep technical explanation of crawl and JS rendering", "Position as senior technical SEO engineer + developer with zero agency overhead"),
    ("SEO-002", "SEO Architecture", "Local SEO Services in Morocco", "/seo/local-seo/", "Ranket (seo-local-maroc), Rhillane (agence-seo-local-maroc)", "Targeting regional business hubs, emphasis on Google Maps pack and citations", "Cookie-cutter location pages without distinct city proof", "Focus on genuine local business growth, verified GBP audits, and regional intent"),
    ("SEO-003", "SEO Architecture", "Technical SEO Services", "/seo/technical-seo/", "Rhillane (technical-seo-agency), Seoptimer", "Audit methodology breakdown, crawl metrics, Core Web Vitals audit", "Often disconnected from actual code fixes; recommendations only", "Bridge code and SEO: I write the React/TypeScript/Vite optimizations directly"),
    ("SEO-004", "SEO Architecture", "SEO Audit Services", "/seo/seo-audit/", "Ranket (audit-seo-gratuit), Rhillane (seo-audit-agency)", "Free preliminary hook leading to in-depth diagnostic proposal", "Automated generic PDF exports that overwhelm business owners", "Actionable, prioritized roadmap categorized by commercial impact and ROI"),
    ("SEO-005", "SEO Architecture", "E-commerce SEO Services", "/seo/ecommerce-seo/", "Rhillane (agence-seo-prestashop-maroc, agence-seo-shopify-maroc)", "Platform specialization (PrestaShop, Shopify, WooCommerce)", "Neglect of crawl budget waste caused by infinite faceted navigation", "Engineered faceted search handling, Schema Merchant markup, product entity clarity"),
    ("SEO-006", "SEO Architecture", "International SEO Services", "/seo/international-seo/", "Ranket (seo-international), Rhillane (agence-seo-international)", "Emphasis on multi-country expansion and translation management", "Failure to address reciprocal hreflang syntax errors and x-default fallbacks", "Flawless technical hreflang architecture, localized subfolder routing, and CDN caching"),
    ("SEO-007", "SEO Architecture", "Keyword Research and Content SEO", "/seo/keyword-research-content/", "Rhillane (keyword-research-in-the-uae), Void", "Visual semantic diagrams, topic cluster explanations", "Focusing purely on high volume rather than buyer intent and conversion readiness", "Search intent hierarchy mapping: connecting keywords directly to revenue-generating landing pages"),
    ("SEO-008", "SEO Architecture", "GEO and AI Search Optimization", "/seo/geo-ai-search/", "Void (aeo-answer-engine-optimization-guide-2025)", "Forward-looking positioning on AI engines (ChatGPT, Perplexity, Gemini)", "Purely speculative content without actionable entity implementation", "Structured entity markup, LLM-readable direct answer formatting, and schema authority"),
    ("SEO-009", "SEO Architecture", "SEO Consulting and Pricing", "/seo/consulting-pricing/", "Rhillane (seo-consultation-agency), Webbuzz (devis-seo)", "Transparent tier breakdown, quote calculator hook", "Hidden fees, vague monthly retainer scopes without guaranteed deliverables", "Clear, transparent deliverables: audit, roadmap, code review, reporting, and KPI milestones"),
    ("SEO-010", "SEO Architecture", "SEO for Businesses in Morocco", "/seo/seo-maroc/", "Ranket (expert-seo-maroc), Rhillane (agence-seo-maroc)", "National brand credibility, sector-specific focus (B2B, tourism, real estate)", "Over-promising guaranteed #1 rankings within weeks", "Sustainable, algorithmic-safe white-hat SEO with verified Search Console proof"),

    # Web Dev Silo
    ("WEB-001", "Web Development Architecture", "Website Design and Development", "/web-development/", "Ranket (agence-web-agadir), Void (services/web)", "End-to-end service offering, visually striking portfolios, responsive claims", "Heavy CMS stacks (Elementor/Divi) resulting in slow load times (<50 Lighthouse)", "Ultra-fast modern stack (React 19, TypeScript, Vite) with 90+ Lighthouse and instant load"),
    ("WEB-002", "Web Development Architecture", "Custom Web Development", "/web-development/custom-development/", "Ranket (agence-developpement-web), Void (developpement-web-sur-mesure)", "Enterprise architecture diagrams, custom API workflows", "High agency pricing and multi-month delays with junior developers", "Direct senior engineering with modern component-driven architecture and rapid delivery"),
    ("WEB-003", "Web Development Architecture", "E-commerce Website Development", "/web-development/ecommerce/", "Rhillane (creation-site-web-ecommerce-ux), Void", "Payment gateway integration (CMI, Stripe), catalog UX", "Slow mobile checkouts leading to high abandonment rates", "Streamlined mobile checkouts, instant product transitions, and integrated SEO architecture"),
    ("WEB-004", "Web Development Architecture", "Web Application Development", "/web-development/web-applications/", "Void (progressive-web-apps-pwa-maroc), DigiSEO", "PWA explanations, dashboard mockups, SaaS case studies", "Complex corporate speak without clear usability demonstrations", "Intuitive, clean SaaS interfaces built in React/TypeScript with state-of-the-art UX"),
    ("WEB-005", "Web Development Architecture", "Mobile App Development", "/web-development/mobile-apps/", "Rhillane (agence-application-mobile)", "Cross-platform development proposition (React Native)", "Lack of native feel and slow rendering in complex lists", "60 FPS GPU-accelerated micro-interactions, responsive touch targets, and native performance"),
    ("WEB-006", "Web Development Architecture", "WordPress Development", "/web-development/wordpress/", "Rhillane (agence-web-wordpress), Void (expertises/wordpress)", "WordPress flexibility, easy client administration", "Overuse of bloated plugins leading to security flaws and 30-score Lighthouse", "Clean custom WordPress themes without page builders, secure, and Core Web Vitals ready"),
    ("WEB-007", "Web Development Architecture", "UX/UI Design Services", "/web-development/ux-ui-design/", "Rhillane (tendances-web-design-2026), Void", "Modern aesthetic benchmarks, typography exploration, Figma previews", "Art-oriented design that ignores conversion rate optimization (CRO)", "CRO-driven UX: clear visual hierarchies, conversion buttons, and effortless user pathways"),
    ("WEB-008", "Web Development Architecture", "Website Maintenance and Performance", "/web-development/maintenance-performance/", "Ranket (maintenance-site-web-maroc), Void", "Security patch updates, server uptime monitoring", "Passive maintenance that ignores performance regressions over time", "Active Core Web Vitals monitoring, automated security scanning, and proactive code tuning"),
    ("WEB-009", "Web Development Architecture", "Website Redesign Services", "/web-development/website-redesign/", "DigiSEO (agence-refonte-site-web-maroc), Ranket", "Before/after showcases, modernization promises", "Catastrophic SEO traffic drops post-redesign due to missing 301 mappings", "Migration-safe redesign protocol: 1-to-1 URL mapping, zero traffic loss, and performance leap"),
    ("WEB-010", "Web Development Architecture", "Website Development Pricing", "/web-development/pricing/", "Void (cout-developpement-site-web-maroc)", "Breakdown of project scopes (Vitrine, E-commerce, Custom app)", "Obscure pricing with opaque add-on charges", "Transparent project tiers, defined timelines, fixed deliverables, and clear ROI justification"),
]

def build_inventory():
    print(f"Loading base workbook from {SRC_INVENTORY}...")
    wb = openpyxl.load_workbook(SRC_INVENTORY)
    
    # ----------------------------------------------------
    # 1. PAGE OVERVIEW SHEET
    # ----------------------------------------------------
    ws_pages = wb["Page Overview"]
    # Clear existing data rows, keep header
    while ws_pages.max_row > 1:
        ws_pages.delete_rows(2)
        
    # Re-insert headers with Silo
    headers_pages = [
        "Page ID", "Silo", "Page Name", "Page Role", "URL Path", "Full Canonical URL",
        "Parent Page", "Locale", "Target Market", "Indexability", "Search Intent", "Priority Tier", "Primary Keyword"
    ]
    for c, h in enumerate(headers_pages, 1):
        cell = ws_pages.cell(1, c, h)
        cell.fill = HEADER_FILL_DEFAULT
        cell.font = HEADER_FONT_DEFAULT
        cell.alignment = ALIGN_CENTER
    
    for r_idx, row in enumerate(PAGES_OVERVIEW, 2):
        silo = row[1]
        fill = CORE_FILL if silo == "Core Brand" else (SEO_FILL if "SEO" in silo else WEB_FILL)
        for c_idx, val in enumerate(row, 1):
            cell = ws_pages.cell(r_idx, c_idx, val)
            cell.font = FONT_REGULAR
            cell.fill = fill
            cell.border = THIN_BORDER
            cell.alignment = ALIGN_CENTER if c_idx in [1, 2, 4, 7, 8, 10, 12] else ALIGN_LEFT
    auto_fit(ws_pages)
    
    # ----------------------------------------------------
    # 2. KEYWORD INVENTORY SHEET
    # ----------------------------------------------------
    ws_kws = wb["Keyword Inventory"]
    while ws_kws.max_row > 1:
        ws_kws.delete_rows(2)
        
    headers_kws = [
        "Keyword ID", "Page ID", "Silo", "Keyword Type", "Target Keyword",
        "Context / Long Tail Variation", "Search Intent", "Reported Volume / Demand",
        "Priority", "Target Page / Section", "Cannibalization Guard Rule"
    ]
    for c, h in enumerate(headers_kws, 1):
        cell = ws_kws.cell(1, c, h)
        cell.fill = HEADER_FILL_DEFAULT
        cell.font = HEADER_FONT_DEFAULT
        cell.alignment = ALIGN_CENTER
        
    for r_idx, row in enumerate(KEYWORDS_DATA, 2):
        silo = row[2]
        fill = CORE_FILL if silo == "Core Brand" else (SEO_FILL if "SEO" in silo else WEB_FILL)
        for c_idx, val in enumerate(row, 1):
            cell = ws_kws.cell(r_idx, c_idx, val)
            cell.font = FONT_BOLD if c_idx in [1, 5] else FONT_REGULAR
            cell.fill = fill
            cell.border = THIN_BORDER
            cell.alignment = ALIGN_CENTER if c_idx in [1, 2, 3, 4, 7, 9] else ALIGN_LEFT
    auto_fit(ws_kws)
    
    # ----------------------------------------------------
    # 3. METADATA AND TECHNICAL SEO SHEET
    # ----------------------------------------------------
    ws_meta = wb["Metadata and Technical SEO"]
    while ws_meta.max_row > 1:
        ws_meta.delete_rows(2)
        
    headers_meta = [
        "Page ID", "Silo", "Locale", "Recommended URL Path", "Full Canonical URL",
        "Page Title (40-60 chars)", "Title Chars", "Meta Description (130-160 chars)",
        "Meta Chars", "H1 Tag (No Hyphens)", "Hreflang Directives", "Schema.org Type", "Indexation Status"
    ]
    for c, h in enumerate(headers_meta, 1):
        cell = ws_meta.cell(1, c, h)
        cell.fill = HEADER_FILL_DEFAULT
        cell.font = HEADER_FONT_DEFAULT
        cell.alignment = ALIGN_CENTER
        
    for r_idx, row in enumerate(METADATA_ROWS, 2):
        silo = row[1]
        fill = CORE_FILL if silo == "Core Brand" else (SEO_FILL if "SEO" in silo else WEB_FILL)
        
        # Unpack row and dynamically calculate exact character counts for title and meta description
        pid, r_silo, locale, url_path, canonical, title, _, desc, _, h1, hreflang, schema, index_stat = row
        exact_title_len = len(title)
        exact_desc_len = len(desc)
        computed_row = [
            pid, r_silo, locale, url_path, canonical, title, exact_title_len,
            desc, exact_desc_len, h1, hreflang, schema, index_stat
        ]
        
        for c_idx, val in enumerate(computed_row, 1):
            cell = ws_meta.cell(r_idx, c_idx, val)
            cell.font = FONT_BOLD if c_idx in [1, 6, 10] else FONT_REGULAR
            cell.fill = fill
            cell.border = THIN_BORDER
            cell.alignment = ALIGN_CENTER if c_idx in [1, 2, 3, 7, 9, 13] else ALIGN_LEFT
    auto_fit(ws_meta)

    # ----------------------------------------------------
    # 4. COMPETITOR RESEARCH / BENCHMARKS SHEET
    # ----------------------------------------------------
    if "Competitor Research" in wb.sheetnames:
        ws_comp = wb["Competitor Research"]
    else:
        ws_comp = wb.create_sheet("Competitor Research")
    while ws_comp.max_row > 1:
        ws_comp.delete_rows(2)
        
    headers_comp = [
        "Page ID", "Silo", "Proposed Page Name", "Recommended URL Path",
        "Benchmark Competitors", "Key Competitor Strengths", "Observed Gaps / Flaws", "Our Differentiation Strategy"
    ]
    for c, h in enumerate(headers_comp, 1):
        cell = ws_comp.cell(1, c, h)
        cell.fill = HEADER_FILL_DEFAULT
        cell.font = HEADER_FONT_DEFAULT
        cell.alignment = ALIGN_CENTER
        
    for r_idx, row in enumerate(COMPETITOR_BENCHMARKS, 2):
        silo = row[1]
        fill = SEO_FILL if "SEO" in silo else WEB_FILL
        for c_idx, val in enumerate(row, 1):
            cell = ws_comp.cell(r_idx, c_idx, val)
            cell.font = FONT_BOLD if c_idx in [1, 3] else FONT_REGULAR
            cell.fill = fill
            cell.border = THIN_BORDER
            cell.alignment = ALIGN_CENTER if c_idx in [1, 2] else ALIGN_LEFT
    auto_fit(ws_comp)
    
    # ----------------------------------------------------
    # 5. UPDATE CHANGE LOG
    # ----------------------------------------------------
    ws_log = wb["Change Log"]
    next_row = ws_log.max_row + 1
    new_log_entries = [
        ("2026-11-09", "Website Architecture & Inventory", "Renamed homepage_inventory.xlsx to website_inventory.xlsx and expanded to all 20 Mother pages", "Incorporate full 100-page SEO and Web Development architecture foundation", "Homepage-only inventory (2 pages)", "Full 22-page master website inventory with color-coded silos", "Senior SEO Architect", "Validated"),
        ("2026-11-09", "Keyword Ownership Architecture", "Mapped unique primary and secondary keywords for every Mother page with strict zero-cannibalization rule", "Prevent SERP cannibalization and enforce topic authority across SEO and Web Dev silos", "No Mother page keyword map", "Exhaustive keyword ownership matrix covering 80+ unique search queries", "Senior SEO Architect", "Validated"),
        ("2026-11-09", "Metadata Engineering", "Drafted and validated complete Title (40-60 chars), Meta Description (130-160 chars), and H1 for all 20 Mother pages", "Ensure flawless search snippet rendering and adherence to zero-hyphen DOM copy rule", "Homepage metadata only", "Full 22-page production-ready metadata matrix", "Senior SEO Architect", "Validated")
    ]
    for r_offset, entry in enumerate(new_log_entries):
        for c_idx, val in enumerate(entry, 1):
            cell = ws_log.cell(next_row + r_offset, c_idx, val)
            cell.font = FONT_REGULAR
            cell.border = THIN_BORDER
            cell.alignment = ALIGN_CENTER if c_idx in [1, 7, 8] else ALIGN_LEFT
    auto_fit(ws_log)

    print(f"Saving enriched workbook to {DEST_INVENTORY}...")
    wb.save(DEST_INVENTORY)
    print("SUCCESS: website_inventory.xlsx created successfully!")

if __name__ == "__main__":
    build_inventory()
