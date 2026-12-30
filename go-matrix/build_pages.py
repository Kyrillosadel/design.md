"""Build the GO Matrix inner pages (About, What we build, FreighMatrix, Arabic, Book a call).

Usage: python3 go-matrix/build_pages.py
Writes site/<page>/index.html. The layout and styles live in site/site.css,
which reads its values from tokens.css (generated from DESIGN.md).
Edit the page content below, then run the script again.
"""
import json
import pathlib

SITE = pathlib.Path(__file__).parent / "site"
URL = "https://www.gomatrixco.com"
EMAIL = "info@gomatrixco.com"
LINKEDIN = "https://www.linkedin.com/company/go-matrix"
FACEBOOK = "https://www.facebook.com/profile.php?id=61597568141778"
INSTAGRAM = "https://www.instagram.com/gomatrixco"
DEMO = "https://freighmatrix.vercel.app/demo"
YEAR = 2026

# Neural G mark, same geometry as the logo on the home page.
N = [[80.6, 24.3], [56.9, 10.6], [30, 15.4], [12.4, 36.3], [12.4, 63.7], [30, 84.6], [56.9, 89.4],
     [80.6, 75.7], [90, 50], [72, 50], [50, 50], [34, 36], [34, 64]]
RAD = [6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 5.5, 7.5, 5.5, 5.5]
E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12],
     [11, 2], [11, 3], [12, 5], [12, 4], [11, 12], [1, 11], [6, 12]]


def mark():
    lines = "".join(f'<line x1="{N[a][0]}" y1="{N[a][1]}" x2="{N[b][0]}" y2="{N[b][1]}"/>' for a, b in E)
    dots = "".join(
        f'<circle cx="{x}" cy="{y}" r="{RAD[i]}"{" fill=\"#E6B94B\"" if i == 10 else ""}/>'
        for i, (x, y) in enumerate(N))
    return (f'<svg viewBox="-4 -4 108 108" aria-hidden="true"><g stroke="currentColor" stroke-width="3" '
            f'stroke-linecap="round">{lines}</g><g fill="currentColor">{dots}</g></svg>')


ICON_PATHS = {
    "erp": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h3M8 16h6"/>',
    "crm": '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3 3 0 0 1 0 5.6M18 14.4c1.8.8 3 2.6 3 4.6"/>',
    "inventory": '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    "hr": '<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-1a7 7 0 0 1 14 0v1"/>',
    "invoice": '<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4M9 11h7M9 15h7M9 19h4"/>',
    "booking": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',
    "dashboard": '<path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/>',
    "ai": '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
    "automation": '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
    "production": '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    "portal": '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 22h8M12 18v4M7 9h5M7 13h10"/>',
    "mobile": '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    "fit": '<path d="M4 4h7v7H4zM13 13h7v7h-7z"/><path d="M13 7.5h4.5V11M11 16.5H6.5V13"/>',
    "connect": '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.3 11l9.4-4.8M7.3 13l9.4 4.8"/>',
    "grow": '<path d="M3 20l6-6 4 4 8-9"/><path d="M15 9h6v6"/>',
    "proof": '<path d="M12 2l8 3v6c0 5-3.5 9.2-8 11-4.5-1.8-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "support": '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2" y="13" width="5" height="7" rx="2"/><rect x="17" y="13" width="5" height="7" rx="2"/>',
    "ship": '<path d="M3 17l2 4h14l2-4z"/><path d="M5 17V9h14v8M9 9V5h6v4"/>',
    "quote": '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
}


def icon(name):
    return (f'<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON_PATHS[name]}</svg></span>')


LINKEDIN_SVG = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.76-2.05 4.02 0 4.76 2.65 4.76 6.08v5.47h-4v-4.85c0-1.16-.02-2.65-1.61-2.65-1.62 0-1.86 1.26-1.86 2.56v4.94h-4z"/></svg>')
INSTAGRAM_SVG = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>')
FACEBOOK_SVG = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.25-1.5 1.55-1.5h1.6V4.2c-.3-.04-1.25-.12-2.35-.12-2.3 0-3.9 1.4-3.9 4v2.3H7.8v3.1h2.6V21z"/></svg>')

NAV = {
    "en": [("/", "Home"), ("/services/", "What we build"), ("/freighmatrix/", "FreighMatrix"),
           ("/about/", "About"), ("/ar/", "العربية")],
    "ar": [("/ar/", "الرئيسية"), ("/ar/#build", "ماذا نبني"), ("/ar/freighmatrix/", "FreighMatrix"),
           ("/ar/#how", "طريقة عملنا"), ("/", "English")],
}

ORG = {"@id": URL + "/#org"}


def page(*, path, lang, title, desc, h1, lede, crumb, body, cta, ld, alt=None):
    d = "rtl" if lang == "ar" else "ltr"
    canonical = URL + path
    nav = "".join(
        f'<a href="{h}"{" aria-current=page" if h == path else ""}{" lang=ar" if t == "العربية" else ""}'
        f'{" lang=en" if t == "English" else ""}>{t}</a>'
        for h, t in NAV[lang])
    crumbs = "".join(f'<a href="{h}">{t}</a> / ' for h, t in crumb[:-1]) + crumb[-1][1]
    alts = ""
    if alt:
        alts = "".join(f'\n<link rel="alternate" hreflang="{k}" href="{URL}{v}">' for k, v in alt.items())
    fonts = ("family=Cairo:wght@400;600;700;800" if lang == "ar" else
             "family=Montserrat:wght@600;700;800&family=Inter:wght@400;500;600")
    home = "/ar/" if lang == "ar" else "/"
    label = "جو ماتريكس" if lang == "ar" else "GO Matrix"
    rights = (f"© {YEAR} جو ماتريكس (GoMatrix)، شركة برمجيات وذكاء اصطناعي في القاهرة، مصر" if lang == "ar"
              else f"© {YEAR} GoMatrix (GO Matrix), software and AI company in Cairo, Egypt")
    flinks = "".join(f'<a href="{h}"{" lang=ar" if t == "العربية" else ""}{" lang=en" if t == "English" else ""}>{t}</a>'
                     for h, t in NAV[lang])
    ld_all = {"@context": "https://schema.org", "@graph": ld + [{
        "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": t, "item": URL + h.split("#")[0]}
            for i, (h, t) in enumerate(crumb)]}]}
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{d}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">{alts}
<meta name="theme-color" content="#7A1C2B">
<link rel="icon" href="/media/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/media/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/media/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GoMatrix">
<meta property="og:locale" content="{"ar_EG" if lang == "ar" else "en_US"}">
<meta property="og:url" content="{canonical}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{URL}/media/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld_all, ensure_ascii=False, separators=(",", ":"))}</script>
</head>
<body>
<header class="top">
  <div class="wrap bar">
    <a class="brand" href="{home}" aria-label="{label}">{mark()}GO MATRIX</a>
    <nav class="nav" aria-label="{"الصفحات" if lang == "ar" else "Pages"}">{nav}</nav>
  </div>
  <div class="wrap">
    <div class="intro">
      <p class="crumb">{crumbs}</p>
      <h1>{h1}</h1>
      <p class="lede">{lede}</p>
      <div class="cta">{cta}</div>
    </div>
  </div>
</header>
<main>
{body}
</main>
<footer><div class="wrap">
  <a class="brand" href="{home}">{mark()}GO MATRIX</a>
  <nav class="flinks" aria-label="{"روابط" if lang == "ar" else "Footer"}">{flinks}</nav>
  <span>{rights}</span>
  <span class="socials"><a class="social" href="{LINKEDIN}" rel="me noopener" target="_blank" aria-label="GoMatrix on LinkedIn">{LINKEDIN_SVG}</a><a class="social" href="{FACEBOOK}" rel="me noopener" target="_blank" aria-label="GoMatrix on Facebook">{FACEBOOK_SVG}</a><a class="social" href="{INSTAGRAM}" rel="me noopener" target="_blank" aria-label="GoMatrix on Instagram">{INSTAGRAM_SVG}</a></span>
</div></footer>
</body>
</html>
'''


def cards(items, with_icon=True):
    return '<div class="grid">' + "".join(
        f'<div class="card">{icon(i) if with_icon else ""}<h3>{t}</h3><p>{p}</p></div>' for i, t, p in items) + "</div>"


def contact(lang="en"):
    if lang == "ar":
        return f'''<section class="contact" id="contact"><div class="wrap">
  <h2>قل لنا ما النظام الذي تحتاجه شركتك.</h2>
  <p>في مكالمة 20 دقيقة نسمع كيف تعمل شركتك اليوم، ثم نرسل لك خريطة نظام من صفحة واحدة. المكالمة والخريطة مجانًا.</p>
  <div class="cta"><a class="btn gold" href="/ar/book/">احجز مكالمة 20 دقيقة</a><a class="btn ghost" href="mailto:{EMAIL}">راسلنا على {EMAIL}</a></div>
</div></section>'''
    return f'''<section class="contact" id="contact"><div class="wrap">
  <h2>Tell us the system you need.</h2>
  <p>In a 20-minute call we hear how your company works today, then send you a one-page system map. The call and the map are free.</p>
  <div class="cta"><a class="btn gold" href="/book/">Book a 20-minute call</a><a class="btn ghost" href="mailto:{EMAIL}">Email {EMAIL}</a></div>
</div></section>'''


STEPS = [
    ("Tell us how you work", "A short call where we listen to how your team runs today and what slows it down."),
    ("We build, you try it", "We build the first version around your real work, and your team tries it early and often."),
    ("Go live, with us close by", "Once it fits, your team moves over and we keep improving it as you grow."),
]


def steps(items):
    return '<div class="steps">' + "".join(f'<div class="card"><h3>{t}</h3><p>{p}</p></div>' for t, p in items) + "</div>"


MODULES = [
    ("erp", "ERP and accounting", "Accounts, budgets and financial reports in one ledger."),
    ("crm", "CRM and sales", "Leads, quotes and customers, from first contact to won deal."),
    ("inventory", "Inventory and warehouse", "Stock levels, movements and reorders you can trust."),
    ("hr", "HR and payroll", "People, attendance, leave and payroll in one place."),
    ("invoice", "Invoicing", "Invoices and payments tracked from issue to paid."),
    ("booking", "Booking and scheduling", "Appointments, resources and shifts without the clashes."),
    ("dashboard", "Dashboards and reports", "Live numbers for managers, without the month-end scramble."),
    ("ai", "AI assistant", "Ask questions of your data and draft routine work."),
    ("automation", "Workflow automation", "Approvals, reminders and hand-offs that run on their own."),
    ("production", "Production and operations", "Orders, jobs and production steps tracked end to end."),
    ("portal", "Customer portal", "Let customers see orders, documents and status themselves."),
    ("mobile", "Mobile app", "Your system in the pocket of every team member."),
]

TALK = '<a class="btn gold" href="/book/">Book a 20-minute call</a>'

# ---------------------------------------------------------------- About
about_body = f'''<section><div class="wrap">
  <div class="prose">
    <h2>Who we are</h2>
    <p style="margin-top:16px">GO Matrix, also written GoMatrix, is a software and AI company in Cairo, Egypt. We design and build custom software and AI for companies. We don't sell a fixed box. We listen to how your team works today, then build the system around it, one module at a time.</p>
    <p>Alongside custom work we build our own products for trades we know well. The first is <a href="/freighmatrix/">FreighMatrix</a>, the ERP and operations system for freight forwarders.</p>
  </div>
</div></section>
<section class="alt"><div class="wrap two">
  <div class="card"><h3>Our mission</h3><p>To give every growing company a system that fits the way it really works, so its people spend their time on customers and decisions, not on chasing spreadsheets and chat threads.</p></div>
  <div class="card"><h3>Our vision</h3><p>Companies in Egypt and the region running on clear, connected systems, with AI quietly taking care of the routine work.</p></div>
  <div class="card"><h3>Who we work with</h3><p>Owners and managers of small and mid-size companies who still run on Excel, email and WhatsApp, and know they have outgrown it. Whether you trade, ship, make, sell or serve, we start from your real work.</p></div>
</div></section>
<section><div class="wrap">
  <div class="head"><h2>Why GO Matrix</h2></div>
  {cards([
      ("fit", "Built around you", "Your processes shape the system, not the other way round."),
      ("connect", "One connected system", "Replace scattered spreadsheets and chats with one source of truth."),
      ("ai", "AI where it helps", "Assistants and automations that take routine work off your team."),
      ("proof", "Proven in real trades", "FreighMatrix shows how we learn an industry and build for it."),
      ("grow", "Start small, grow", "Begin with the modules you need and add more when you are ready."),
      ("support", "With you after launch", "We stay close by and keep improving the system as you grow."),
  ])}
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>How we build your system</h2><p>We start small, with your real work, and only move on when it fits your team.</p></div>
  {steps(STEPS)}
</div></section>
<section><div class="wrap">
  <div class="head"><h2>Questions about GO Matrix</h2></div>
  <div class="faq">
    <details><summary>What does GO Matrix do?</summary><p>GO Matrix builds custom business systems for companies: ERP, CRM, inventory, HR and payroll, dashboards, workflow automation and AI assistants. See <a href="/services/">what we build</a>.</p></details>
    <details><summary>Is GoMatrix the same company as GO Matrix?</summary><p>Yes. GoMatrix and GO Matrix are the same company, at www.gomatrixco.com. In Arabic we are جو ماتريكس.</p></details>
    <details><summary>Where is GO Matrix based?</summary><p>We are based in Cairo, Egypt, and work with companies in Egypt and the region.</p></details>
    <details><summary>Which products does GO Matrix make?</summary><p><a href="/freighmatrix/">FreighMatrix</a>, an ERP for freight forwarders with a product tour online, and GOldMatrix, our next product, which is in the works.</p></details>
    <details><summary>How do I contact GO Matrix?</summary><p>Email <a href="mailto:{EMAIL}">{EMAIL}</a> and tell us how your company works today.</p></details>
  </div>
</div></section>
{contact()}'''

ABOUT = page(
    path="/about/", lang="en",
    title="About GO Matrix (GoMatrix) | Software and AI company in Cairo",
    desc="GO Matrix (GoMatrix) is a software and AI company in Cairo, Egypt, that builds custom ERP, CRM and AI systems for companies, and FreighMatrix for freight forwarders.",
    h1="About GO Matrix",
    lede="GO Matrix (GoMatrix) is a software and AI company in Cairo, Egypt. We build the system your company needs, around the way your team really works.",
    crumb=[("/", "GO Matrix"), ("/about/", "About")],
    cta=TALK + '<a class="btn ghost" href="/services/">What we build</a>',
    body=about_body,
    ld=[{"@type": "AboutPage", "url": URL + "/about/", "name": "About GO Matrix", "about": ORG, "inLanguage": "en"}])

# ---------------------------------------------------------------- Services
services_body = f'''<section><div class="wrap">
  <div class="head"><h2>Pick the parts your company needs</h2><p>Every company runs differently, so we never sell you a fixed box. Choose the modules you need and we connect them into one system.</p></div>
  {cards(MODULES)}
  <p class="note">Want to try it? <a href="/#build">Build your system on the home page</a> and email us the list.</p>
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>One system, not twelve tools</h2><p>Each module shares the same customers, products, people and numbers, so information is entered once and seen everywhere it is needed.</p></div>
  <div class="two">
    <div class="card"><h3>Today: Excel, email and WhatsApp</h3><ul class="list was" style="margin-top:14px">
      <li>Quotes and orders buried in email threads</li><li>Stock and customer lists in separate spreadsheets</li><li>Approvals lost in group chats</li><li>Reports put together by hand at month end</li></ul></div>
    <div class="card"><h3>With your GO Matrix system</h3><ul class="list" style="margin-top:14px">
      <li>Every request tracked from new to done</li><li>Customers, stock and accounts in one place</li><li>Approvals and reminders that run on their own</li><li>Live dashboards, and an AI assistant to ask</li></ul></div>
  </div>
  <p class="note">Examples for illustration.</p>
</div></section>
<section><div class="wrap">
  <div class="head"><h2>A ready-made example: FreighMatrix</h2><p>For freight forwarders we built FreighMatrix, an ERP for rate requests, quotes, shipments, customers and agents. It shows how we learn a trade and build around it.</p></div>
  <div class="cta"><a class="btn brand" href="/freighmatrix/">See FreighMatrix</a></div>
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>How we build your system</h2><p>We start small, with your real work, and only move on when it fits your team.</p></div>
  {steps(STEPS)}
</div></section>
{contact()}'''

SERVICES = page(
    path="/services/", lang="en",
    title="Custom ERP, CRM and AI systems for companies | GO Matrix",
    desc="GO Matrix builds custom ERP, CRM, inventory, HR and payroll, invoicing, dashboards, workflow automation and AI assistants for companies in Egypt and the region.",
    h1="Custom ERP, CRM and AI systems, built around your company",
    lede="GO Matrix builds the business system your company needs: ERP, CRM, inventory, HR, dashboards, automations and AI assistants, connected into one place.",
    crumb=[("/", "GO Matrix"), ("/services/", "What we build")],
    cta=TALK + '<a class="btn ghost" href="/#build">Build your system</a>',
    body=services_body,
    ld=[{"@type": "Service", "name": "Custom business software development", "serviceType": "Custom ERP, CRM and AI systems",
         "provider": ORG, "areaServed": ["EG", "Middle East"], "url": URL + "/services/",
         "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Modules", "itemListElement": [
             {"@type": "Offer", "itemOffered": {"@type": "Service", "name": t, "description": p}} for _, t, p in MODULES]}}])

# ---------------------------------------------------------------- FreighMatrix
FM_SIZE = {"requests": (1728, 663), "shipments": (1728, 740), "accounting": (1728, 653)}


def shots(items, lang):
    '''Real screens of the FreighMatrix tour. On phones the picture scrolls sideways so the text stays readable.'''
    out = []
    for name, title, text, alt in items:
        w, h = FM_SIZE[name]
        out.append(f'<figure class="shot"><figcaption><h3>{title}</h3><p>{text}</p></figcaption>'
                   f'<div class="shot-view" tabindex="0" role="region" aria-label="{title}"><img src="/media/fm-{name}-{lang}.webp" width="{w}" height="{h}" loading="lazy" alt="{alt}"></div></figure>')
    return '<div class="shots">' + "".join(out) + "</div>"


def faq(items):
    return '<div class="faq">' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in items) + "</div>"


FM_ALT = {"en": "/freighmatrix/", "ar": "/ar/freighmatrix/", "x-default": "/freighmatrix/"}

fm_body = f"""<section class="fm"><div class="wrap">
  <div class="head"><h2>See the screens your team would use</h2><p>These are screens from our product tour. The companies and numbers in them are sample data.</p></div>
  {shots([
      ("requests", "Rate requests and quotes", "Sales sends the request, operations adds the options from each carrier, and the quote goes out as a PDF with your company name.", "Rate requests listed by client, route, service and status"),
      ("shipments", "Shipments", "Every shipment with its client, route, cargo, departure date and status. Freight can be in dollars and clearance in Egyptian pounds on the same shipment.", "Shipments listed by client, route, service, cargo, departure date and status"),
      ("accounting", "Accounting", "Profit and loss, the general ledger and customer balances, in the same system as your shipments.", "Profit and loss beside customer balances grouped by how late they are"),
  ], "en")}
  <div class="cta" style="margin-top:28px"><a class="btn brand" href="{DEMO}">Watch the product tour</a></div>
</div></section>
<section class="alt fm"><div class="wrap">
  <div class="head"><h2>Built so an owner can trust it</h2></div>
  {cards([
      ("erp", "Your own database", "Each company gets a separate copy with its own database. No other company shares it."),
      ("hr", "You decide who sees what", "Give each person access to the parts they need: shipments, sales, invoices or accounts."),
      ("globe", "Arabic and English screens", "Each person can work in the language they prefer."),
  ])}
</div></section>
<section class="fm"><div class="wrap two" style="align-items:center">
  <div class="prose">
    <h2>Made for the way forwarders work</h2>
    <p style="margin-top:16px">Many forwarding teams keep rate requests in email, shipments in Excel and follow-up in WhatsApp. FreighMatrix gives the team one place to work, from the rate request to the accounts.</p>
  </div>
  <video class="video" src="/media/freighmatrix.mp4" poster="/media/poster.jpg" controls playsinline preload="none" aria-label="FreighMatrix video"></video>
</div></section>
<section class="alt fm"><div class="wrap">
  <div class="head"><h2>Questions owners ask</h2></div>
  {faq([
      ("Can I try it myself?", "The tour online is for viewing only. On the call we show you the working system and go through one of your own jobs."),
      ("Does it do tax e-invoices?", "We set e-invoicing up for each company with its own Tax Authority details and e-seal, and test it with you first."),
      ("Does it connect to Nafeza?", "Not today. If your company needs it, tell us on the call so we can say what it would take."),
      ("What does it cost?", "You get a written price after the call, based on your team and the parts you need. The call is free."),
      ("What if we need something it doesn't have?", "GO Matrix builds FreighMatrix in Cairo, so we can add to it. We tell you first what exists today and what would be new work."),
  ])}
</div></section>
{contact()}"""

FM_LD = {"@type": "SoftwareApplication", "name": "FreighMatrix", "applicationCategory": "BusinessApplication",
         "applicationSubCategory": "Freight forwarding ERP", "operatingSystem": "Web", "inLanguage": ["en", "ar"],
         "description": "ERP for freight forwarders: rate requests, quotes, shipments, invoices and accounting in one place.",
         "url": URL + "/freighmatrix/", "sameAs": DEMO, "publisher": ORG, "creator": ORG}

FREIGHMATRIX = page(
    path="/freighmatrix/", lang="en",
    title="FreighMatrix: ERP for freight forwarders | GO Matrix",
    desc="FreighMatrix is the ERP for freight forwarders by GO Matrix in Cairo: rate requests, quotes, shipments, invoices and accounting in one place, with Arabic and English screens.",
    h1="FreighMatrix, the ERP for freight forwarders",
    lede="Rate requests, quotes, shipments, invoices and accounting in one system, with Arabic and English screens. Built by GO Matrix in Cairo.",
    crumb=[("/", "GO Matrix"), ("/freighmatrix/", "FreighMatrix")],
    cta=f'<a class="btn gold" href="/book/">Book a 20-minute call</a><a class="btn ghost" href="{DEMO}">Watch the product tour</a><a class="btn ghost" href="/ar/freighmatrix/" lang="ar">بالعربي</a>',
    body=fm_body, alt=FM_ALT, ld=[FM_LD])

fm_ar_body = f"""<section class="fm"><div class="wrap">
  <div class="head"><h2>شوف الشاشات اللي فريقك هيشتغل عليها</h2><p>دي شاشات من جولة المنتج. الشركات والأرقام اللي فيها بيانات تجريبية.</p></div>
  {shots([
      ("requests", "طلبات الأسعار وعروض الأسعار", "المبيعات تبعت الطلب، والتشغيل يضيف أسعار كل خط، والعرض يطلع PDF باسم شركتك.", "طلبات الأسعار بالعميل والمسار والخدمة والحالة"),
      ("shipments", "الشحنات", "كل شحنة بعميلها ومسارها وبضاعتها وميعاد الإبحار وحالتها. والنولون ممكن يكون بالدولار والتخليص بالجنيه في نفس الشحنة.", "الشحنات بالعميل والمسار والخدمة والبضاعة وموعد الإبحار والحالة"),
      ("accounting", "الحسابات", "الأرباح والخسائر ودفتر الأستاذ وأرصدة العملاء، جنب الشحنات في نفس النظام.", "الأرباح والخسائر وأرصدة العملاء حسب مدة التأخير"),
  ], "ar")}
  <div class="cta" style="margin-top:28px"><a class="btn brand" href="{DEMO}">شوف جولة المنتج</a></div>
</div></section>
<section class="alt fm"><div class="wrap">
  <div class="head"><h2>معمول عشان صاحب الشركة يطمن</h2></div>
  {cards([
      ("erp", "قاعدة بيانات ليك لوحدك", "كل شركة ليها نسخة منفصلة بقاعدة بيانات خاصة بيها. مفيش شركة تانية بتشاركك فيها."),
      ("hr", "إنت اللي تحدد مين يشوف إيه", "كل موظف يدخل على الأجزاء اللي محتاجها بس: الشحنات أو المبيعات أو الفواتير أو الحسابات."),
      ("globe", "شاشات بالعربي والإنجليزي", "كل واحد في الفريق يشتغل باللغة اللي تريحه."),
  ])}
</div></section>
<section class="fm"><div class="wrap two" style="align-items:center">
  <div class="prose">
    <h2>معمول لطريقة شغل شركات الشحن</h2>
    <p style="margin-top:16px">في شركات كتير، طلبات الأسعار في الإيميل، والشحنات في Excel، والمتابعة على واتساب. FreighMatrix بيدّي الفريق مكان واحد يشتغل فيه، من طلب السعر لحد الحسابات.</p>
  </div>
  <video class="video" src="/media/freighmatrix.mp4" poster="/media/poster.jpg" controls playsinline preload="none" aria-label="فيديو FreighMatrix بالإنجليزي"></video>
</div></section>
<section class="alt fm"><div class="wrap">
  <div class="head"><h2>أسئلة أصحاب الشركات</h2></div>
  {faq([
      ("أقدر أجرّبه بنفسي؟", "الجولة اللي على الإنترنت للمشاهدة بس. في المكالمة بنوريك النظام وهو شغال، ونمشي معاك في شغلانة حقيقية من عندك."),
      ("فيه فاتورة إلكترونية؟", "بنجهّزها لكل شركة ببياناتها وختمها الإلكتروني، ونجرّبها معاك الأول."),
      ("بيتوصل بنافذة؟", "لأ، مش دلوقتي. لو شركتك محتاجة ده، قول لنا في المكالمة ونوضح لك محتاج إيه عشان يتعمل."),
      ("بكام؟", "بنبعتلك سعر مكتوب بعد المكالمة، حسب حجم فريقك والأجزاء اللي محتاجها. المكالمة مجانًا."),
      ("ولو محتاجين حاجة مش موجودة فيه؟", "GO Matrix هي اللي بتبني FreighMatrix في القاهرة، فنقدر نزوّد عليه. بنقولك الأول إيه الموجود النهارده وإيه اللي هيبقى شغل جديد."),
  ])}
</div></section>
{contact("ar")}"""

FREIGHMATRIX_AR = page(
    path="/ar/freighmatrix/", lang="ar",
    title="FreighMatrix: سيستم شركات الشحن الدولي (فريت فورواردر) | جو ماتريكس",
    desc="FreighMatrix نظام ERP لشركات الشحن الدولي من جو ماتريكس في القاهرة: طلبات الأسعار وعروض الأسعار والشحنات والفواتير والحسابات في مكان واحد، بشاشات عربي وإنجليزي.",
    h1="FreighMatrix، سيستم شركات الشحن الدولي",
    lede="طلبات الأسعار وعروض الأسعار والشحنات والفواتير والحسابات في نظام واحد، بشاشات عربي وإنجليزي. من جو ماتريكس (GO Matrix) في القاهرة.",
    crumb=[("/ar/", "جو ماتريكس"), ("/ar/freighmatrix/", "FreighMatrix")],
    cta=f'<a class="btn gold" href="/ar/book/">احجز مكالمة 20 دقيقة</a><a class="btn ghost" href="{DEMO}">شوف جولة المنتج</a><a class="btn ghost" href="/freighmatrix/" lang="en">In English</a>',
    body=fm_ar_body, alt=FM_ALT, ld=[dict(FM_LD, url=URL + "/ar/freighmatrix/")])

# ---------------------------------------------------------------- Arabic
AR_MODULES = [
    ("erp", "ERP والحسابات", "الحسابات والميزانيات والتقارير المالية في دفتر واحد."),
    ("crm", "CRM والمبيعات", "العملاء المحتملون وعروض الأسعار والعملاء، من أول تواصل حتى إتمام الصفقة."),
    ("inventory", "المخزون والمستودعات", "أرصدة المخزون وحركته وإعادة الطلب بأرقام تثق بها."),
    ("hr", "الموارد البشرية والرواتب", "الموظفون والحضور والإجازات والرواتب في مكان واحد."),
    ("invoice", "الفواتير", "متابعة الفواتير والمدفوعات من الإصدار حتى التحصيل."),
    ("booking", "الحجوزات والمواعيد", "المواعيد والموارد والورديات بدون تعارض."),
    ("dashboard", "لوحات المتابعة والتقارير", "أرقام حية للمديرين بدون زحمة آخر الشهر."),
    ("ai", "مساعد ذكاء اصطناعي", "اسأل عن بياناتك واترك له صياغة الأعمال الروتينية."),
    ("automation", "أتمتة سير العمل", "موافقات وتذكيرات وتسليمات تتم تلقائيًا."),
    ("production", "الإنتاج والعمليات", "الطلبات والمهام وخطوات الإنتاج متابعة من البداية للنهاية."),
    ("portal", "بوابة العملاء", "عملاؤك يتابعون طلباتهم ومستنداتهم وحالتها بأنفسهم."),
    ("mobile", "تطبيق موبايل", "نظامك في جيب كل فرد في فريقك."),
]

ar_body = f'''<section id="build"><div class="wrap">
  <div class="head"><h2>اختر ما تحتاجه شركتك</h2><p>كل شركة تعمل بطريقتها، لذلك لا نبيع لك نظامًا جاهزًا مغلقًا. اختر الأجزاء التي تحتاجها ونربطها لك في نظام واحد.</p></div>
  {cards(AR_MODULES)}
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>من رسائل متفرقة إلى نظام واحد</h2></div>
  <div class="two">
    <div class="card"><h3>اليوم: Excel والإيميل وواتساب</h3><ul class="list was" style="margin-top:14px">
      <li>عروض الأسعار والطلبات ضائعة في رسائل الإيميل</li><li>المخزون وقوائم العملاء في ملفات Excel منفصلة</li><li>الموافقات تضيع في الجروبات</li><li>التقارير تُجمع يدويًا آخر كل شهر</li></ul></div>
    <div class="card"><h3>مع نظام جو ماتريكس</h3><ul class="list" style="margin-top:14px">
      <li>كل طلب متابَع من البداية حتى الإنجاز</li><li>العملاء والمخزون والحسابات في مكان واحد</li><li>موافقات وتذكيرات تعمل تلقائيًا</li><li>لوحات متابعة حية ومساعد ذكاء اصطناعي تسأله</li></ul></div>
  </div>
  <p class="note">أمثلة للتوضيح.</p>
</div></section>
<section id="freighmatrix" class="fm"><div class="wrap">
  <div class="head"><h2>منتجاتنا</h2><p>إلى جانب الأنظمة المخصصة، نبني منتجات جاهزة لمجالات نعرفها جيدًا.</p></div>
  <div class="two">
    <div class="card"><h3 lang="en" dir="ltr" style="text-align:right">FreighMatrix</h3><p>نظام ERP لشركات الشحن والشحن الدولي (فريت فورواردر): طلبات الأسعار وعروض الأسعار والشحنات والفواتير والحسابات في نظام واحد، مع جولة تقدر تشوفها اليوم.</p>
      <div class="cta" style="margin-top:18px"><a class="btn brand" href="/ar/freighmatrix/">اعرف أكتر عن FreighMatrix</a><a class="btn" style="border-color:currentColor" href="{DEMO}">شوف الجولة</a></div></div>
    <div class="card"><h3 lang="en" dir="ltr" style="text-align:right">GOldMatrix</h3><p>منتجنا القادم قيد التطوير، فريد ومصنوع بشغف. اطلب أن تراه مبكرًا.</p></div>
  </div>
</div></section>
<section class="alt" id="how"><div class="wrap">
  <div class="head"><h2>كيف نبني نظامك</h2><p>نبدأ صغيرًا، من شغلك الحقيقي، ولا ننتقل للخطوة التالية إلا عندما يناسب فريقك.</p></div>
  {steps([
      ("احكِ لنا طريقة عملكم", "مكالمة قصيرة نسمع فيها كيف يعمل فريقك اليوم وما الذي يعطّله."),
      ("نبني وأنت تجرّب", "نبني النسخة الأولى حول شغلك الحقيقي، ويجرّبها فريقك مبكرًا وباستمرار."),
      ("التشغيل الفعلي ونحن معك", "عندما يناسبكم النظام ينتقل فريقك إليه، ونستمر في تطويره مع نموكم."),
  ])}
</div></section>
{contact("ar")}'''

AR = page(
    path="/ar/", lang="ar",
    title="جو ماتريكس GO Matrix | أنظمة ERP وCRM وذكاء اصطناعي للشركات في القاهرة",
    desc="جو ماتريكس (GO Matrix) شركة برمجيات وذكاء اصطناعي في القاهرة، مصر. نبني أنظمة ERP وCRM والمخزون والموارد البشرية والذكاء الاصطناعي حسب طريقة عمل شركتك، وFreighMatrix لشركات الشحن.",
    h1="أي نظام تحتاجه شركتك، نبنيه لك.",
    lede="جو ماتريكس (GO Matrix) شركة برمجيات وذكاء اصطناعي في القاهرة، مصر. نصمم ونبني أنظمة مخصصة للشركات: ERP وCRM والمخزون والموارد البشرية ولوحات المتابعة والأتمتة وأكثر. احكِ لنا كيف يعمل فريقك، ونفصّل النظام على مقاسه.",
    crumb=[("/ar/", "جو ماتريكس")],
    cta='<a class="btn gold" href="/ar/book/">احجز مكالمة 20 دقيقة</a><a class="btn ghost" href="#build">ماذا نبني</a>',
    body=ar_body,
    alt={"en": "/", "ar": "/ar/", "x-default": "/"},
    ld=[{"@type": "WebPage", "url": URL + "/ar/", "name": "جو ماتريكس GO Matrix", "inLanguage": "ar", "about": ORG}])

# ---------------------------------------------------------------- Booking
# Paste the online calendar link here (for example a Zoho Bookings page) once it exists.
# While it is empty, the form writes a complete email that the visitor sends.
BOOKING_URL = "https://gomatrix.zohobookings.com/5022517000000044045"

BOOK_JS = """(function(){var f=document.getElementById('book'),q=new URLSearchParams(location.search),src=(q.get('src')||'').replace(/[^a-z0-9_-]/gi,'').slice(0,24);
function text(){var out=[];f.querySelectorAll('[data-l]').forEach(function(g){var v=[].map.call(g.querySelectorAll('input,select,textarea'),function(i){return(i.type==='checkbox')?(i.checked?i.value:''):i.value.trim()}).filter(Boolean).join(', ');if(v)out.push('▪ '+g.dataset.l+': '+v)});if(src)out.push('▪ Ref: '+src);return out.join('\\r\\n\\r\\n')}
f.addEventListener('submit',function(e){e.preventDefault();var c=f.elements.company.value.trim();location.href='mailto:__EMAIL__?subject='+encodeURIComponent(f.dataset.subject+' - '+c)+'&body='+encodeURIComponent(text());document.getElementById('after').hidden=false});
document.getElementById('copy').addEventListener('click',function(){var b=this,t=b.textContent,d=function(m){b.textContent=m;setTimeout(function(){b.textContent=t},2000)};navigator.clipboard.writeText(text()).then(function(){d(b.dataset.ok)},function(){d(b.dataset.no)})})})();"""

BOOK_T = {
    "en": dict(
        subject="Book a 20-minute call", name="Your name", company="Company", contact="Best phone or WhatsApp to reach you",
        team="People in the company", teams=["1 to 9", "10 to 50", "51 to 200", "More than 200"],
        run="What runs your work today?", runs=["Excel", "WhatsApp", "Email", "An accounting program", "An ERP or CRM", "Paper"],
        pain="What wastes the most time?", pain_ph="For example: stock numbers never match, or quotes take two days",
        when="Days and times that suit you", when_ph="For example: Sunday or Monday after 4 PM, Cairo time",
        send="Write my booking email", copy="Copy my answers", ok="Copied", no="Copy failed", opt="optional",
        hint=f"The button opens your email app with everything filled in. Press send there and the request reaches us.",
        after=f"If no email opened, copy your answers and send them to {EMAIL}.",
        priv="We use your answers only to prepare and arrange the call.", online="Pick a time", now="Pick a time now", now_p="Choose a free slot in our calendar. It takes about a minute.",
        form="Or tell us about your work and we arrange the time"),
    "ar": dict(
        subject="حجز مكالمة 20 دقيقة", name="اسمك", company="اسم الشركة", contact="رقم موبايل أو واتساب نوصلك عليه",
        team="عدد الموظفين", teams=["من 1 إلى 9", "من 10 إلى 50", "من 51 إلى 200", "أكثر من 200"],
        run="الشغل ماشي على إيه النهارده؟", runs=["Excel", "واتساب", "إيميل", "برنامج حسابات", "نظام ERP أو CRM", "ورق"],
        pain="إيه أكتر حاجة بتضيع وقتكم؟", pain_ph="مثلًا: أرقام المخزن عمرها ما بتطابق، أو عرض السعر بياخد يومين",
        when="الأيام والمواعيد المناسبة لك", when_ph="مثلًا: الأحد أو الإثنين بعد 4 العصر بتوقيت القاهرة",
        send="جهّز إيميل الحجز", copy="انسخ إجاباتي", ok="تم النسخ", no="لم يتم النسخ", opt="اختياري",
        hint="الزر يفتح برنامج الإيميل عندك وكل البيانات مكتوبة. اضغط إرسال هناك ويوصلنا طلبك.",
        after=f"لو الإيميل ما فتحش، انسخ إجاباتك وابعتها على {EMAIL}.",
        priv="نستخدم إجاباتك للتجهيز للمكالمة وتحديد موعدها فقط.", online="اختار الموعد", now="اختار الموعد دلوقتي", now_p="اختار وقت فاضي من جدول مواعيدنا. بتاخد حوالي دقيقة.",
        form="أو احكي لنا عن شغلك وإحنا نرتب الموعد"),
}


def book_form(lang):
    t = BOOK_T[lang]
    checks = "".join(f'<label class="pick"><input type="checkbox" name="tools" value="{r}"><span>{r}</span></label>' for r in t["runs"])
    opts = "".join(f"<option>{o}</option>" for o in t["teams"])
    online = f'''<div class="card pick-time"><h3>{t["now"]}</h3><p>{t["now_p"]}</p><div class="cta"><a class="btn gold" href="{BOOKING_URL}" rel="noopener">{t["online"]}</a></div></div>
  <h3 class="or-form">{t["form"]}</h3>
  ''' if BOOKING_URL else ""
    return f'''{online}<form class="card form" id="book" data-subject="{t["subject"]}" action="mailto:{EMAIL}" method="post" enctype="text/plain">
  <div class="field" data-l="{t["name"]}"><label for="f-name">{t["name"]}</label><input id="f-name" name="name" autocomplete="name" required></div>
  <div class="field" data-l="{t["company"]}"><label for="f-co">{t["company"]}</label><input id="f-co" name="company" autocomplete="organization" required></div>
  <div class="field" data-l="{t["contact"]}"><label for="f-tel">{t["contact"]} <small>({t["opt"]})</small></label><input id="f-tel" name="phone" type="tel" autocomplete="tel" dir="ltr"></div>
  <div class="field" data-l="{t["team"]}"><label for="f-team">{t["team"]}</label><select id="f-team" name="team">{opts}</select></div>
  <fieldset class="field wide" data-l="{t["run"]}"><legend>{t["run"]}</legend><div class="picks">{checks}</div></fieldset>
  <div class="field wide" data-l="{t["pain"]}"><label for="f-pain">{t["pain"]}</label><textarea id="f-pain" name="problem" rows="3" placeholder="{t["pain_ph"]}" required></textarea></div>
  <div class="field wide" data-l="{t["when"]}"><label for="f-when">{t["when"]}</label><input id="f-when" name="when" placeholder="{t["when_ph"]}" required></div>
  <div class="wide"><div class="cta"><button class="btn {"line" if BOOKING_URL else "gold"}" type="submit">{t["send"]}</button><button class="btn line" type="button" id="copy" data-ok="{t["ok"]}" data-no="{t["no"]}">{t["copy"]}</button></div>
  <p class="note">{t["hint"]}</p><p class="note" id="after" role="status" hidden><b>{t["after"]}</b></p><p class="note">{t["priv"]}</p></div>
</form>
<script>{BOOK_JS.replace("__EMAIL__", EMAIL)}</script>'''


BOOK_EN = page(
    path="/book/", lang="en",
    title="Book a free 20-minute system call | GO Matrix",
    desc="Tell GO Matrix how your company works today. In a free 20-minute call we find what to put in a system first, then send you a one-page system map.",
    h1="Twenty minutes, then a one-page map of your system",
    lede="Show us how one order or job moves through your company today. GO Matrix (GoMatrix) will tell you which part to put in a system first, and which parts can wait. Free, and yours to keep.",
    crumb=[("/", "GO Matrix"), ("/book/", "Book a call")],
    cta='<a class="btn gold" href="#book">Book my call</a><a class="btn ghost" href="/ar/book/" lang="ar">بالعربي</a>',
    alt={"en": "/book/", "ar": "/ar/book/", "x-default": "/book/"},
    body=f'''<section><div class="wrap">
  <div class="head"><h2>Choose how to book</h2><p>Both ways lead to the same free 20-minute call.</p></div>
  {book_form("en")}
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>What happens on the call</h2></div>
  {steps([
      ("You walk us through one real job", "From the first request to the money collected. We listen for work that is typed twice or waits on one person."),
      ("We show you the closest example", "A short look at a system that handles that kind of work. For freight forwarders, that is FreighMatrix."),
      ("You get your system map", "One page by email: what to build first, what can wait, and what it would take."),
  ])}
</div></section>
<section><div class="wrap">
  <div class="head"><h2>Before you book</h2></div>
  <div class="faq">
    <details><summary>Is it really free?</summary><p>Yes. The call and the one-page map are free, and you can use the map with anyone. If you want us to build it, we send a written price first.</p></details>
    <details><summary>Who should join?</summary><p>The owner or the manager who decides, plus the person who does the work every day if they can.</p></details>
    <details><summary>What if a ready-made program is enough for us?</summary><p>Then we will say so. A custom system only makes sense when ready-made programs don't fit the way you work.</p></details>
    <details><summary>Which languages and countries?</summary><p>Arabic or English, online, wherever your company is.</p></details>
  </div>
</div></section>''',
    ld=[{"@type": "ContactPage", "url": URL + "/book/", "name": "Book a call with GO Matrix", "about": ORG, "inLanguage": "en"}])

BOOK_AR = page(
    path="/ar/book/", lang="ar",
    title="احجز مكالمة مجانية 20 دقيقة | جو ماتريكس GO Matrix",
    desc="احكِ لجو ماتريكس كيف تعمل شركتك اليوم. في مكالمة مجانية 20 دقيقة نحدد أول جزء يستحق نظامًا، ثم نرسل لك خريطة نظام من صفحة واحدة.",
    h1="20 دقيقة، وبعدها خريطة نظام شركتك في صفحة واحدة",
    lede="ورّينا إزاي أوردر أو شغلانة واحدة بتمشي في شركتك النهارده. جو ماتريكس (GoMatrix) هتقولك أنهي جزء تبدأ بيه، وأنهي جزء يستنى. مجانًا، والخريطة بتاعتك.",
    crumb=[("/ar/", "جو ماتريكس"), ("/ar/book/", "احجز مكالمة")],
    cta='<a class="btn gold" href="#book">احجز مكالمتي</a><a class="btn ghost" href="/book/" lang="en">In English</a>',
    alt={"en": "/book/", "ar": "/ar/book/", "x-default": "/book/"},
    body=f'''<section><div class="wrap">
  <div class="head"><h2>احجز بالطريقة اللي تريحك</h2><p>الطريقتين بيوصلوك لنفس المكالمة المجانية، 20 دقيقة.</p></div>
  {book_form("ar")}
</div></section>
<section class="alt"><div class="wrap">
  <div class="head"><h2>إيه اللي بيحصل في المكالمة</h2></div>
  {steps([
      ("تحكي لنا عن شغلانة حقيقية", "من أول طلب العميل لحد ما الفلوس تتحصل. بندوّر على اللي بيتكتب مرتين أو واقف على شخص واحد."),
      ("نوريك أقرب مثال", "نظرة سريعة على نظام بيعمل نفس نوع الشغل. لشركات الشحن الدولي، المثال هو FreighMatrix."),
      ("توصلك خريطة نظامك", "صفحة واحدة على الإيميل: نبدأ بإيه، وإيه يستنى، ومحتاجين إيه عشان يتنفذ."),
  ])}
</div></section>
<section><div class="wrap">
  <div class="head"><h2>قبل ما تحجز</h2></div>
  <div class="faq">
    <details><summary>مجانًا فعلًا؟</summary><p>أيوه. المكالمة والخريطة مجانًا، وتقدر تستخدم الخريطة مع أي حد. لو حبيت نبني النظام، بنبعتلك سعر مكتوب الأول.</p></details>
    <details><summary>مين يحضر المكالمة؟</summary><p>صاحب الشركة أو المدير اللي بياخد القرار، ومعاه الشخص اللي بيعمل الشغل كل يوم لو ينفع.</p></details>
    <details><summary>ولو برنامج جاهز يكفينا؟</summary><p>هنقولك كده بصراحة. النظام المخصص بيفرق بس لما البرامج الجاهزة ما تمشيش مع طريقة شغلك.</p></details>
    <details><summary>بأي لغة وفي أي بلد؟</summary><p>بالعربي أو الإنجليزي، أونلاين، وشركتك في أي مكان.</p></details>
  </div>
</div></section>''',
    ld=[{"@type": "ContactPage", "url": URL + "/ar/book/", "name": "احجز مكالمة مع جو ماتريكس", "about": ORG, "inLanguage": "ar"}])

for rel, html in [("about", ABOUT), ("services", SERVICES), ("freighmatrix", FREIGHMATRIX), ("ar", AR),
                  ("ar/freighmatrix", FREIGHMATRIX_AR),
                  ("book", BOOK_EN), ("ar/book", BOOK_AR)]:
    out = SITE / rel / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(SITE.parent))
