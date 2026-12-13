#!/usr/bin/env node
/**
 * Static-site build helper (no dependencies). Run from the repo root:  node scripts/build.js
 *
 *  1. Generates the 50 state pages (/<state>.html) from js/state-data.js
 *  2. Regenerates sitemap.xml from the HTML files that exist
 *  3. Applies the shared header/footer, canonical host, URL fixes and JSON-LD hygiene to every page
 *
 * It is idempotent: running it twice produces the same output.
 */
const fs = require('fs');
const path = require('path');

const HOST = 'https://tattoo.doitbylaw.com';
const SITE = 'Do It By Law';
const REVIEWED = 'December 2026';
const { stateLaws } = require('../js/state-data.js');
const KEYS = Object.keys(stateLaws);
const NOINDEX = ['contact.html', 'privacy-policy.html', 'terms-of-service.html', 'disclaimer.html'];

// ---------------------------------------------------------------- helpers
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, c) => { fs.mkdirSync(path.dirname(f) || '.', { recursive: true }); fs.writeFileSync(f, c); };
const canonical = f => f === 'index.html' ? HOST + '/' : HOST + '/' + f;
const ld = o => '<script type="application/ld+json">\n' + JSON.stringify(o, null, 2) + '\n</script>';

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    if (['node_modules', '.git', 'scripts'].includes(f)) continue;
    const p = path.join(dir, f);
    fs.statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const htmlFiles = () => walk('.').map(f => f.replace(/^\.\//, '')).filter(f => f.endsWith('.html') && !f.startsWith('google'));

// ---------------------------------------------------------------- shared chrome
const NAV = `<a class="skip-link" href="#main">Skip to content</a>
<nav class="main-nav" aria-label="Main">
    <div class="nav-container">
      <div class="nav-brand">
        <a href="/">
          <img src="/images/logo.svg" alt="" class="nav-logo" width="40" height="40">
          <span class="brand-text">Do It By Law</span>
        </a>
      </div>
      <button class="mobile-menu-toggle" id="mobileMenuToggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="navMenu">
        <span></span><span></span><span></span>
      </button>
      <ul class="nav-menu" id="navMenu">
        <li><a href="/">Home</a></li>
        <li><a href="/tool.html">Age Checker</a></li>
        <li><a href="/comparison.html">Compare States</a></li>
        <li><a href="/consent-form.html">Consent Form</a></li>
        <li class="nav-dropdown">
          <a href="#" class="dropdown-toggle">Guides <span class="dropdown-arrow">▼</span></a>
          <ul class="dropdown-menu">
            <li><a href="/can-you-get-a-tattoo-under-18.html">Tattoo Under 18</a></li>
            <li><a href="/blog/parental-consent-guide.html">Parental Consent</a></li>
            <li><a href="/blog/tattoo-age-myths.html">Age Law Myths</a></li>
            <li><a href="/blog/choosing-safe-parlor.html">Choosing a Safe Parlor</a></li>
            <li><a href="/blog/tattoo-removal-minors.html">Tattoo Removal for Minors</a></li>
          </ul>
        </li>
        <li><a href="/faq.html">FAQ</a></li>
        <li><a href="/blog/">Blog</a></li>
      </ul>
    </div>
  </nav>`;

const FOOTER = `<footer class="main-footer">
    <div class="footer-content">
      <div class="footer-section">
        <h3>Do It By Law</h3>
        <p>Plain-English guides to tattoo age laws in the United States. Information only, not legal advice.</p>
      </div>
      <div class="footer-section">
        <h4>Tools</h4>
        <ul>
          <li><a href="/tool.html">Age Checker</a></li>
          <li><a href="/comparison.html">Compare States</a></li>
          <li><a href="/consent-form.html">Consent Form Generator</a></li>
        </ul>
      </div>
      <div class="footer-section">
        <h4>Guides</h4>
        <ul>
          <li><a href="/can-you-get-a-tattoo-under-18.html">Tattoo Under 18</a></li>
          <li><a href="/blog/parental-consent-guide.html">Parental Consent</a></li>
          <li><a href="/blog/tattoo-age-myths.html">Age Law Myths</a></li>
          <li><a href="/blog/tattoo-removal-minors.html">Tattoo Removal</a></li>
          <li><a href="/faq.html">FAQ</a></li>
          <li><a href="/resources.html">Official Resources</a></li>
        </ul>
      </div>
      <div class="footer-section">
        <h4>Site</h4>
        <ul>
          <li><a href="/about.html">About</a></li>
          <li><a href="/contact.html">Contact</a></li>
          <li><a href="/privacy-policy.html">Privacy Policy</a></li>
          <li><a href="/terms-of-service.html">Terms of Service</a></li>
          <li><a href="/disclaimer.html">Disclaimer</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; 2026 Do It By Law. Providing legal information, not legal advice. Laws change; confirm with your state before acting.</p>
    </div>
  </footer>`;

// ---------------------------------------------------------------- state pages
const NEIGHBORS = {
  alabama: 'florida georgia mississippi tennessee', alaska: 'washington hawaii oregon', arizona: 'california nevada utah newmexico colorado',
  arkansas: 'missouri tennessee mississippi louisiana texas oklahoma', california: 'oregon nevada arizona', colorado: 'wyoming nebraska kansas oklahoma newmexico utah',
  connecticut: 'newyork massachusetts rhodeisland', delaware: 'maryland pennsylvania newjersey', florida: 'georgia alabama', georgia: 'florida alabama tennessee northcarolina southcarolina',
  hawaii: 'california alaska', idaho: 'washington oregon nevada utah wyoming montana', illinois: 'wisconsin iowa missouri kentucky indiana', indiana: 'michigan ohio kentucky illinois',
  iowa: 'minnesota wisconsin illinois missouri nebraska southdakota', kansas: 'nebraska missouri oklahoma colorado', kentucky: 'illinois indiana ohio westvirginia virginia tennessee missouri',
  louisiana: 'texas arkansas mississippi', maine: 'newhampshire', maryland: 'pennsylvania delaware virginia westvirginia', massachusetts: 'newhampshire vermont newyork connecticut rhodeisland',
  michigan: 'wisconsin indiana ohio', minnesota: 'northdakota southdakota iowa wisconsin', mississippi: 'tennessee alabama louisiana arkansas', missouri: 'iowa illinois kentucky tennessee arkansas oklahoma kansas nebraska',
  montana: 'idaho wyoming southdakota northdakota', nebraska: 'southdakota iowa missouri kansas colorado wyoming', nevada: 'oregon idaho utah arizona california',
  newhampshire: 'maine vermont massachusetts', newjersey: 'newyork pennsylvania delaware', newmexico: 'arizona colorado oklahoma texas utah', newyork: 'vermont massachusetts connecticut newjersey pennsylvania',
  northcarolina: 'virginia tennessee georgia southcarolina', northdakota: 'montana southdakota minnesota', ohio: 'michigan pennsylvania westvirginia kentucky indiana', oklahoma: 'kansas missouri arkansas texas newmexico colorado',
  oregon: 'washington idaho nevada california', pennsylvania: 'newyork newjersey delaware maryland westvirginia ohio', rhodeisland: 'connecticut massachusetts', southcarolina: 'northcarolina georgia',
  southdakota: 'northdakota minnesota iowa nebraska wyoming montana', tennessee: 'kentucky virginia northcarolina georgia alabama mississippi arkansas missouri', texas: 'newmexico oklahoma arkansas louisiana',
  utah: 'idaho wyoming colorado newmexico arizona nevada', vermont: 'newhampshire massachusetts newyork', virginia: 'maryland westvirginia kentucky tennessee northcarolina', washington: 'idaho oregon',
  westvirginia: 'ohio pennsylvania maryland virginia kentucky', wisconsin: 'minnesota iowa illinois michigan', wyoming: 'montana southdakota nebraska colorado utah idaho',
};

function minorsText(s) {
  if (!s.consent) return 'Not permitted';
  const age = s.consentAge === null ? 'No statutory minimum age reported' : `From age ${s.consentAge}`;
  return age + (s.presence ? ', with a parent or guardian present' : ', with parental consent');
}

function statePage(key) {
  const s = stateLaws[key], n = s.name, file = key + '.html';
  const nb0 = (NEIGHBORS[key] || '').split(' ').filter(k => stateLaws[k]);
  const consentTxt = s.consent
    ? (s.consentAge === null ? 'with written parental consent' : `from age ${s.consentAge} with parental consent`)
    : null;
  const lead = s.consent
    ? `You must be 18 to get a tattoo in ${n} without permission. Minors can reportedly be tattooed ${consentTxt}${s.presence ? ', and a parent or guardian generally has to be present' : ''}.`
    : `You must be 18 to get a tattoo in ${n}. Parental consent does not allow a minor to be tattooed.`;
  const title = `Tattoo Age in ${n}: Laws & Parental Consent`;
  const desc = s.consent
    ? `How old to get a tattoo in ${n}: 18, or younger with parental consent. Check your age and compare nearby states.`
    : `How old to get a tattoo in ${n}: 18, with no parental consent exception. Check your age and compare nearby states.`;

  const faqs = [
    [`How old do you have to be to get a tattoo in ${n}?`, s.consent ? `You must be 18 to get a tattoo in ${n} on your own. Minors can reportedly be tattooed ${consentTxt}${s.presence ? ' with a parent or guardian present' : ''}. Individual shops can set a higher minimum.` : `You must be 18. ${n} does not let a parent consent to a tattoo for a minor.`],
    [`Can a 16-year-old get a tattoo in ${n}?`, s.consent && (s.consentAge === null || s.consentAge <= 16) ? `Reportedly yes, with parental consent${s.presence ? ' and a parent present' : ''}. Many shops still refuse clients under 18, so call ahead.` : `No. A 16-year-old cannot be tattooed in ${n} ${s.consent ? `until age ${s.consentAge}, even with consent` : 'even with a parent’s permission'}.`],
    [`Can a 17-year-old get a tattoo in ${n} with parental consent?`, s.consent && (s.consentAge === null || s.consentAge <= 17) ? `Reportedly yes. A parent or guardian must consent${s.presence ? ' and be present during the session' : ''}, and the shop will usually want photo ID for both of you.` : `No. ${n} requires you to be 18, and parental consent does not change that.`],
    [`What can I do if I am under 18 in ${n}?`, `Wait until your 18th birthday, or ask the state health department which exceptions apply. Do not use a fake ID: it can bring criminal charges for you and the artist, and the tattoo can only be removed with laser treatment.`],
  ];

  const nb = nb0;
  const nbRows = [key, ...nb].map(k => {
    const x = stateLaws[k];
    return `<tr${k === key ? ' class="current-state"' : ''}><td>${k === key ? esc(x.name) : `<a href="/${k}.html">${esc(x.name)}</a>`}</td><td>18</td><td>${esc(minorsText(x))}</td></tr>`;
  }).join('\n            ');

  const strictN = KEYS.filter(k => !stateLaws[k].consent).length;
  const consentN = KEYS.length - strictN;
  const nbNo = nb0.filter(k => !stateLaws[k].consent).length;
  const rank = s.consent
    ? `${n} is one of ${consentN} states that allow minors to be tattooed with parental consent${s.consentAge ? `, and one of ${KEYS.filter(k => stateLaws[k].consentAge === s.consentAge).length} that set a minimum age of ${s.consentAge}` : ', and like most of them it states no minimum age'}.`
    : `${n} is one of ${strictN} states where a minor cannot be tattooed even with parental consent.`;
  const nbLine = nb0.length ? ` Of its ${nb0.length} neighboring states, ${nbNo} do not allow minors to be tattooed and ${nb0.length - nbNo} do.` : '';
  const consentSection = s.consent ? `
        <section id="consent">
          <h2>Parental consent in ${esc(n)}</h2>
          <p>Where minors can be tattooed, shops typically ask for the following. The exact list depends on the shop and the current rules, so confirm before you book.</p>
          <ul>
            <li>Government-issued photo ID for the minor and for the parent or guardian</li>
            <li>Proof of the parent-child or guardianship relationship (for example a birth certificate)</li>
            <li>A signed consent form${s.presence ? ', with the parent or guardian present during the tattoo' : ''}</li>
          </ul>
          ${s.note ? `<p>${esc(s.note)}</p>` : ''}
          <p><a href="/consent-form.html">Generate a consent form</a> to take to your appointment.</p>
        </section>` : `
        <section id="consent">
          <h2>Why parental consent does not help in ${esc(n)}</h2>
          <p>${esc(n)} does not offer a consent exception, so a signed form or a parent in the room does not make it legal to tattoo a minor. A shop that agrees to do it is breaking the law and puts its license at risk.</p>
          ${s.note ? `<p>${esc(s.note)}</p>` : ''}
        </section>`;

  const crumbs = [['Home', HOST + '/'], [`${n} Tattoo Laws`, canonical(file)]];
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': canonical(file) + '#webpage', url: canonical(file), name: title, description: desc, inLanguage: 'en-US', dateModified: '2026-12-11', isPartOf: { '@id': HOST + '/#website' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${canonical(file)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="${SITE}">
  <meta property="og:url" content="${canonical(file)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${HOST}/images/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="/css/main.css">
  <link rel="stylesheet" href="/css/responsive.css">
${schema.map(ld).join('\n')}
</head>
<body>
  ${NAV}

  <div class="breadcrumb">
    <div class="container">
      <a href="/">Home</a><span class="separator">›</span><span class="current">${esc(n)} Tattoo Laws</span>
    </div>
  </div>

  <header class="page-header">
    <div class="container">
      <div class="header-content">
        <img src="/images/${key}-map.svg" alt="" class="state-icon-large" width="80" height="80">
        <div class="header-text">
          <h1>${esc(n)} Tattoo Age Laws</h1>
          <p class="subtitle">How old you have to be to get a tattoo in ${esc(n)}, and what parents need to know</p>
          <div class="meta-info"><span>Last reviewed: ${REVIEWED}</span>${s.statute ? `<span>${esc(s.statute)}</span>` : ''}</div>
        </div>
      </div>
    </div>
  </header>

  <main id="main">
  <section class="quick-answer">
    <div class="container">
      <div class="answer-box">
        <h2 class="answer-title">Quick Answer</h2>
        <div class="answer-content">
          <p class="lead-answer"><strong>${esc(lead)}</strong></p>
          <ul class="key-points">
            <li>Without consent: 18 and over</li>
            <li>Minors: ${esc(minorsText(s))}</li>
            <li>Shops can set a higher minimum age than the law</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <section class="embedded-tool">
    <div class="container">
      <div class="tool-card">
        <h2>Check your eligibility in ${esc(n)}</h2>
        <form id="stateAgeCheck" class="age-form" data-state="${key}">
          <div class="form-group">
            <label for="userAge">Your age</label>
            <input type="number" id="userAge" placeholder="e.g. 17" min="1" max="120" inputmode="numeric" required>
          </div>
          <button type="submit" class="btn btn-primary btn-large">Check eligibility</button>
        </form>
        <div id="toolResult" class="tool-result hidden" aria-live="polite"></div>
      </div>
    </div>
  </section>

  <article class="main-content">
    <div class="container">
      <div class="content-main">
        <section id="requirements">
          <h2>${esc(n)} tattoo age requirements</h2>
          <table class="comparison-table">
            <tbody>
              <tr><th scope="row">Age without consent</th><td>18</td></tr>
              <tr><th scope="row">Minors</th><td>${esc(minorsText(s))}</td></tr>
              <tr><th scope="row">Parent present</th><td>${s.consent ? (s.presence ? 'Required' : 'Not stated') : 'Not applicable'}</td></tr>
              ${s.statute ? `<tr><th scope="row">Statute</th><td>${esc(s.statute)}</td></tr>` : ''}
            </tbody>
          </table>
          <p class="data-note">Tattoo laws change. Confirm with the ${esc(n)} health department or licensing board before relying on this page. See <a href="/resources.html">official resources</a>.</p>
        </section>
${consentSection}
        <section id="faq">
          <h2>${esc(n)} tattoo age FAQ</h2>
          ${faqs.map(f => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n          ')}
        </section>

        <section id="nearby">
          <h2>${esc(n)} compared with nearby states</h2>
          <table class="comparison-table">
            <thead><tr><th>State</th><th>Age without consent</th><th>Minors</th></tr></thead>
            <tbody>
            ${nbRows}
            </tbody>
          </table>
          <p>${esc(rank)}${esc(nbLine)}</p>
          <p><a href="/comparison.html">Compare all 50 states</a> · <a href="/can-you-get-a-tattoo-under-18.html">Getting a tattoo under 18</a> · <a href="/tool.html">Full age checker</a></p>
        </section>

        <section id="guides">
          <h2>Related guides</h2>
          <ul>
            <li><a href="/blog/parental-consent-guide.html">Parental consent for minor tattoos: what parents need to know</a></li>
            <li><a href="/blog/tattoo-age-myths.html">Tattoo age law myths, debunked</a></li>
            <li><a href="/blog/choosing-safe-parlor.html">How to choose a safe tattoo parlor</a></li>
            <li><a href="/blog/tattoo-removal-minors.html">Tattoo removal for minors</a></li>
            <li><a href="/faq.html">Tattoo age law FAQ</a> · <a href="/blog/">All guides</a></li>
          </ul>
        </section>

        <section id="all-states">
          <h2>Tattoo age laws in other states</h2>
          <ul class="state-pill-list">${KEYS.filter(k => k !== key).map(k => `<li><a href="/${k}.html">${esc(stateLaws[k].name)}</a></li>`).join('')}</ul>
        </section>
      </div>
    </div>
  </article>
  </main>

  ${FOOTER}

  <script src="/js/state-data.js"></script>
  <script src="/js/navigation.js"></script>
  <script src="/js/age-checker.js"></script>
</body>
</html>
`;
}


// ---------------------------------------------------------------- homepage
function homePage() {
  const title = 'Tattoo Age Laws by State: How Old Do You Have to Be?';
  const desc = 'How old do you have to be to get a tattoo? See tattoo age laws and parental consent rules for all 50 states, and check your own eligibility in seconds.';
  const faqs = [
    ['How old do you have to be to get a tattoo?', 'You must be 18 to get a tattoo without permission in every US state. Some states let a minor be tattooed with a parent’s consent; others do not allow it at all.'],
    ['Can minors get tattoos with parental consent?', 'It depends on the state. In the strictest states a parent’s signature changes nothing. Most of those states state no minimum age; Florida and New Jersey say 16 and Idaho says 14. A parent is often required to be present.'],
    ['What happens if you get a tattoo under 18 where it is not allowed?', 'The artist can be fined, charged or lose their license. A minor who uses a fake ID can face fraud or forgery charges.'],
    ['Do tattoo shops have to follow the same age rules?', 'Shops must follow state law and can be stricter. Many only tattoo customers who are 18 or older.'],
    ['Where can I confirm the law in my state?', 'Ask your state health department or tattoo licensing board. Our resources page links to official sources.'],
  ];
  const opts = KEYS.map(k => `<option value="${k}">${esc(stateLaws[k].name)}</option>`).join('');
  const grid = KEYS.map(k => `<li><a href="/${k}.html">${esc(stateLaws[k].name)} tattoo age</a></li>`).join('');
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Organization', '@id': HOST + '/#organization', name: SITE, url: HOST + '/', logo: { '@type': 'ImageObject', url: HOST + '/images/logo.svg' }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: 'contact@doitbylaw.com', availableLanguage: 'English' } },
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': HOST + '/#website', url: HOST + '/', name: SITE, publisher: { '@id': HOST + '/#organization' }, inLanguage: 'en-US' },
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': HOST + '/#webpage', url: HOST + '/', name: title, description: desc, dateModified: '2026-12-11', isPartOf: { '@id': HOST + '/#website' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) },
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${HOST}/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${SITE}">
  <meta property="og:url" content="${HOST}/">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${HOST}/images/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="/css/main.css">
  <link rel="stylesheet" href="/css/responsive.css">
${schema.map(ld).join('\n')}
</head>
<body>
  ${NAV}
  <main id="main">
  <header class="page-header"><div class="container">
    <h1>Tattoo Age Laws by State</h1>
    <p class="subtitle">How old you have to be to get a tattoo in every US state, and when parental consent works</p>
  </div></header>

  <section class="embedded-tool"><div class="container"><div class="tool-card">
    <h2>Check if you can get a tattoo</h2>
    <form id="quickCheck" class="quick-form">
      <div class="form-group"><label for="quickState">State</label>
        <select id="quickState" required><option value="">Select a state</option>${opts}</select></div>
      <div class="form-group"><label for="quickAge">Your age</label>
        <input type="number" id="quickAge" min="1" max="120" inputmode="numeric" placeholder="e.g. 17" required></div>
      <button type="submit" class="btn btn-primary btn-large">Check eligibility</button>
    </form>
    <div id="quickResult" class="tool-result hidden" aria-live="polite"></div>
    <p class="data-note">Need to include parent details? Use the <a href="/tool.html">full age checker</a>.</p>
  </div></div></section>

  <section class="main-content"><div class="container"><div class="content-main">
    <section id="answer">
      <h2>The short answer</h2>
      <p>Every state sets 18 as the age to get a tattoo on your own. For minors it splits three ways: <a href="/comparison.html#strictest">states that do not allow it</a>, <a href="/comparison.html#age-16">states that allow it from 16 with consent</a>, and <a href="/comparison.html#lenient">a few that allow it younger</a>. Read <a href="/can-you-get-a-tattoo-under-18.html">can you get a tattoo under 18</a> for what shops ask for.</p>
    </section>

    <section id="states">
      <h2>Choose your state</h2>
      <ul class="state-pill-list">${grid}</ul>
      <p><a href="/comparison.html">Compare all 50 states side by side</a>, or use the <a href="/tool.html">full age checker</a>.</p>
    </section>

    <section id="guides">
      <h2>Guides for teens and parents</h2>
      <ul>
        <li><a href="/can-you-get-a-tattoo-under-18.html">Can you get a tattoo under 18?</a>: rules for 15, 16 and 17-year-olds</li>
        <li><a href="/blog/parental-consent-guide.html">Parental consent guide</a>: what parents sign and what shops ask for</li>
        <li><a href="/consent-form.html">Consent form generator</a>: a printable form for your appointment</li>
        <li><a href="/blog/tattoo-age-myths.html">Tattoo age law myths</a>: what is true and what is not</li>
        <li><a href="/blog/choosing-safe-parlor.html">Choosing a safe tattoo parlor</a>: licensing and hygiene checks</li>
        <li><a href="/blog/tattoo-removal-minors.html">Tattoo removal for minors</a>: options and costs</li>
        <li><a href="/faq.html">Tattoo age law FAQ</a>, <a href="/resources.html">official resources</a> and <a href="/blog/">all guides</a></li>
      </ul>
    </section>

    <section id="faq">
      <h2>Frequently asked questions</h2>
      ${faqs.map(f => `<details class="faq-item"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n      ')}
      <p><a href="/faq.html">More questions answered</a></p>
    </section>

    <p class="data-note">General information, not legal advice. Last reviewed ${REVIEWED}. State rules change, so confirm with your state before you book.</p>
  </div></div></section>
  </main>
  ${FOOTER}
  <script src="/js/state-data.js"></script>
  <script src="/js/navigation.js"></script>
  <script src="/js/age-checker.js"></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------- comparison tables (static, crawlable)
function stateList(filter) {
  return '<ul class="state-pill-list">' + KEYS.filter(k => filter(stateLaws[k])).map(k => `<li><a href="/${k}.html">${esc(stateLaws[k].name)}</a></li>`).join('') + '</ul>';
}
function comparisonBlock() {
  const rows = KEYS.map(k => { const s = stateLaws[k]; return `<tr><td><a href="/${k}.html">${esc(s.name)}</a></td><td>18</td><td>${esc(minorsText(s))}</td></tr>`; }).join('\n');
  const strict = stateList(s => !s.consent), lenient = stateList(s => s.consent && (s.consentAge === null || s.consentAge < 16)), age16 = stateList(s => s.consent && (s.consentAge === null || s.consentAge <= 16));
  return `<!--STATIC-START-->
<section id="all-states" class="static-compare">
  <h2>Tattoo age laws for all 50 states</h2>
  <p>Every state sets 18 as the age to be tattooed without permission. The difference is whether a minor can be tattooed with a parent's consent.</p>
  <div class="table-scroll"><table class="comparison-table"><thead><tr><th>State</th><th>Age without consent</th><th>Minors</th></tr></thead><tbody>
${rows}
  </tbody></table></div>
  <h3 id="strictest">Strictest states: no tattoos for minors, even with consent</h3>
  ${strict}
  <h3 id="age-16">States that reportedly allow tattoos at 16 with consent</h3>
  ${age16}
  <h3 id="lenient">Most lenient states: consent works below 16, or no minimum age</h3>
  ${lenient}
  <p class="data-note">Based on a statute-cited reference table reviewed December 2026. Laws change, so confirm with your state before relying on it.</p>
</section>
<!--STATIC-END-->`;
}

// ---------------------------------------------------------------- normalization of hand-written pages
const LINK_MAP = {
  'can-you-get-tattoo-at-15.html': 'can-you-get-a-tattoo-under-18.html', 'can-you-get-tattoo-at-16.html': 'can-you-get-a-tattoo-under-18.html',
  'can-you-get-tattoo-at-17.html': 'can-you-get-a-tattoo-under-18.html', 'guides/getting-first-tattoo-underage.html': 'can-you-get-a-tattoo-under-18.html',
  'guides/fake-id-penalties.html': 'can-you-get-a-tattoo-under-18.html', 'guides/tattoo-age-verification.html': 'can-you-get-a-tattoo-under-18.html',
  'guides/minor-tattoo-laws-explained.html': 'can-you-get-a-tattoo-under-18.html', 'guides/parental-consent-requirements.html': 'blog/parental-consent-guide.html',
  'strictest-tattoo-age-laws.html': 'comparison.html#strictest', 'most-lenient-tattoo-age-laws.html': 'comparison.html#lenient',
  'states-allowing-16-year-olds.html': 'comparison.html#age-16', 'states-allowing-17-year-olds.html': 'comparison.html#all-states',
  'tools.html': 'tool.html', 'tool-enhancement.html': 'tool.html', 'search.html': 'comparison.html', 'tattoo-directory.html': 'resources.html',
  'newsletter.html': 'blog/', 'map.html': 'comparison.html', 'consent-form-generator.html': 'consent-form.html', 'privacy.html': 'privacy-policy.html', 'terms.html': 'terms-of-service.html',
  'blog/tattoo-age-requirements-complete-guide-2026.html': 'comparison.html', 'blog/state-comparison-2025.html': 'comparison.html', 'blog/state-comparison-2026.html': 'comparison.html',
  'blog/parental-consent-tattoo-laws-explained.html': 'blog/parental-consent-guide.html', 'blog/tattoo-removal-laws-for-minors.html': 'blog/tattoo-removal-minors.html',
  'blog/medical-tattoos-for-minors-what-parents-need-to-know.html': 'blog/parental-consent-guide.html', 'blog/tattoo-artist-licensing-requirements-by-state.html': 'blog/choosing-safe-parlor.html',
  'blog/ear-piercing-age-laws.html': 'blog/', 'blog/body-modification-laws-guide.html': 'blog/', 'blog/body-piercing-age-requirements.html': 'blog/', 'body-modification.html': 'blog/',
  'js/main.js': null, 'js/search.js': null, 'js/analytics.js': null,
};
for (const p of ['privacy-policy', 'terms-of-service', 'disclaimer', 'contact', 'faq']) for (const d of ['blog', 'guides']) LINK_MAP[`${d}/${p}.html`] = `${p}.html`;
LINK_MAP['blog/privacy.html'] = 'privacy-policy.html'; LINK_MAP['blog/terms.html'] = 'terms-of-service.html';
const HYPH = { 'new-york': 'newyork', 'new-jersey': 'newjersey', 'new-mexico': 'newmexico', 'new-hampshire': 'newhampshire', 'north-carolina': 'northcarolina', 'south-carolina': 'southcarolina', 'north-dakota': 'northdakota', 'south-dakota': 'southdakota', 'west-virginia': 'westvirginia', 'rhode-island': 'rhodeisland' };

/** Resolve a link found in `file` to a root-absolute path, applying redirects for removed pages. Returns null to unwrap/remove. */
function fixLink(href, file) {
  if (/^(https?:|mailto:|tel:|javascript:|data:|#|\/\/)/.test(href)) {
    const m = href.match(/^https?:\/\/(?:tattoo\.)?doitbylaw\.com(\/.*)?$/);
    if (!m) return href;
    href = m[1] || '/';
    file = 'index.html';
  }
  const [pathPart, hash = ''] = href.split('#');
  const [p0, query = ''] = pathPart.split('?');
  let p = p0.startsWith('/') ? p0.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(file), p0));
  p = p.replace(/^\.\//, '');
  if (p === '' || p === '.' || p === 'index.html') return '/' + (hash ? '#' + hash : '');
  let m = p.match(/^(?:states\/|piercing\/)?([a-z-]+)\.html$/);
  if (/^piercing\//.test(p)) p = 'index.html';
  else if (/^states\//.test(p)) p = p.slice(7);
  if (p === 'blog/index.html') p = 'blog/';
  if (m && HYPH[m[1]]) p = HYPH[m[1]] + '.html';
  if (/^(yukon-territory|british-columbia)\.html$/.test(p)) return null;
  if (p in LINK_MAP) { if (LINK_MAP[p] === null) return null; const t = LINK_MAP[p].split('#'); p = t[0]; return '/' + p + (t[1] ? '#' + t[1] : hash ? '#' + hash : ''); }
  if (p === 'blog/') return '/blog/' + (hash ? '#' + hash : '');
  return '/' + p + (query ? '?' + query : '') + (hash ? '#' + hash : '');
}

function cleanLd(block, file, isHome) {
  let j;
  try { j = JSON.parse(block); } catch { return null; }
  const items = Array.isArray(j) ? j : [j];
  const keep = [];
  for (const it of items) {
    const t = it['@type'];
    if (!isHome && (t === 'Organization' || t === 'WebSite')) continue;
    delete it.aggregateRating;
    if (t === 'WebSite') delete it.potentialAction;
    if (t === 'Organization') { delete it.sameAs; it.logo = { '@type': 'ImageObject', url: HOST + '/images/logo.svg' }; }
    if (t === 'HowTo' || t === 'Dataset') continue; // no rich result, adds nothing
    keep.push(it);
  }
  const s = JSON.stringify(keep.length === 1 ? keep[0] : keep, (k, v) => {
    if (typeof v !== 'string') return v;
    if (/^https?:\/\/(tattoo\.)?doitbylaw\.com/.test(v)) {
      const fixed = fixLink(v.replace(/^(https?:\/\/(?:tattoo\.)?doitbylaw\.com)(?=[a-z])/, '$1/'), file);
      return fixed === null ? v : (fixed.startsWith('/') ? HOST + fixed : fixed);
    }
    return v;
  }, 2);
  return keep.length ? '<script type="application/ld+json">\n' + s + '\n</script>' : '';
}

function pageTitleForCrumb(h) { const t = (h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || ''; return t.replace(/<[^>]+>/g, '').replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim(); }

function normalize(file) {
  let h = read(file);
  const isHome = file === 'index.html';
  const canon = canonical(file);

  // legacy blog wrapper: a second <h1> "Do It By Law" logo block around the nav
  h = h.replace(/<header>\s*<div class="container">\s*<div class="logo">[\s\S]*?<\/div>\s*(?=[\s\S]*?<nav class="main-nav")/, '')
       .replace(/(<span id="main"><\/span>)<\/div>\s*<\/header>/, '$1');
  h = h.replace(/<a class="skip-link"[^>]*>Skip to content<\/a>\s*/g, '');

  // chrome
  h = h.replace(/<nav class="main-nav"[\s\S]*?<\/nav>/, NAV).replace(/<footer[\s\S]*?<\/footer>/, FOOTER);

  // domain + malformed URLs
  h = h.replace(/https?:\/\/(?:tattoo\.)?doitbylaw\.com(?=[a-z])/g, HOST + '/').replace(/https?:\/\/doitbylaw\.com/g, HOST);

  // canonical / og
  h = h.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canon}">`)
       .replace(/(<meta property="og:url" content=")[^"]*/, `$1${canon}`)
       .replace(/(<meta (?:property|name)="(?:og|twitter):image" content=")[^"]*/g, `$1${HOST}/images/og-image.jpg`)
       .replace(/(<meta name="twitter:url" content=")[^"]*/, `$1${canon}`);

  // remove icon-font stylesheet (not used once the empty <i> tags are stripped)
  h = h.replace(/\s*<link[^>]*font-awesome[^>]*>/g, '');
  // canonical + description must exist
  if (!/rel="canonical"/.test(h)) h = h.replace('</title>', `</title>\n  <link rel="canonical" href="${canon}">`);
  if (!/name="description"/.test(h)) { const d = (h.match(/"description":\s*"([^"]+)"/) || [])[1]; h = h.replace('</title>', `</title>\n  <meta name="description" content="${esc(d || (h.match(/<title>([^<]*)/) || [])[1] || SITE)}">`); }

  // json-ld
  let hasCrumb = false;
  h = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, body) => { if (/BreadcrumbList/.test(body)) hasCrumb = true; const r = cleanLd(body, file, isHome); return r === null ? m : r; });
  if (!isHome && !hasCrumb) {
    const parts = [['Home', HOST + '/']];
    if (file.startsWith('blog/') && file !== 'blog/index.html') parts.push(['Blog', HOST + '/blog/']);
    parts.push([pageTitleForCrumb(h) || file, canon]);
    h = h.replace('</head>', ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: parts.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] })) }) + '\n</head>');
  }

  // links and assets -> root-absolute, redirected where pages were merged
  h = h.replace(/<a\b([^>]*?)\shref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (m, a, href, b, inner) => {
    const f = fixLink(href, file);
    if (f === null) return inner;
    return `<a${a} href="${f}"${b}>${inner}</a>`;
  });
  h = h.replace(/<script[^>]*src="[^"]*js\/(?:main|search|analytics)\.js"[^>]*><\/script>\s*/g, '');
  h = h.replace(/<link\b([^>]*?)\shref="([^"]*)"/g, (m, a, href) => /rel="canonical"/.test(a) ? m : `<link${a} href="${/^(https?:|\/\/|#|data:)/.test(href) ? href : fixLink(href, file) || href}"`);
  h = h.replace(/<(script|img|source)\b([^>]*?)\ssrc="([^"]*)"/g, (m, t, a, src) => `<${t}${a} src="${/^(https?:|\/\/|data:)/.test(src) ? src : fixLink(src, file) || src}"`);
  // each script once
  const seen = new Set();
  h = h.replace(/<script src="([^"]+)"><\/script>\s*/g, (m, s) => seen.has(s) ? '' : (seen.add(s), m));

  // icon-font tags with no icon font loaded render as empty boxes
  h = h.replace(/<i class="fa[sbr]? [^"]*"><\/i>\s*/g, '');

  // related guides on blog posts (idempotent)
  if (/^blog\/(?!index)/.test(file)) {
    h = h.replace(/\s*<!--RELATED-START-->[\s\S]*?<!--RELATED-END-->/, '');
    const posts = [['/blog/parental-consent-guide.html', 'Parental consent guide'], ['/blog/tattoo-age-myths.html', 'Tattoo age law myths'], ['/blog/choosing-safe-parlor.html', 'Choosing a safe tattoo parlor'], ['/blog/tattoo-removal-minors.html', 'Tattoo removal for minors']].filter(x => x[0] !== '/' + file);
    const rel = `\n<!--RELATED-START-->\n<aside class="related-guides container" style="max-width: 900px; margin: 2rem auto; padding: 0 1rem;">\n  <h2>Keep reading</h2>\n  <ul>\n    <li><a href="/can-you-get-a-tattoo-under-18.html">Can you get a tattoo under 18?</a></li>\n    ${posts.map(x => `<li><a href="${x[0]}">${x[1]}</a></li>`).join('\n    ')}\n    <li><a href="/tool.html">Check your state and age</a></li>\n    <li><a href="/comparison.html">Compare tattoo age laws in all 50 states</a></li>\n    <li><a href="/consent-form.html">Generate a parental consent form</a></li>\n    <li><a href="/blog/">All guides</a></li>\n  </ul>\n  <p>Popular states: ${['california', 'texas', 'florida', 'newyork', 'georgia', 'illinois'].map(k => `<a href="/${k}.html">${stateLaws[k].name}</a>`).join(', ')}.</p>\n</aside>\n<!--RELATED-END-->\n`;
    h = h.replace(/<\/main>/, '</main>' + rel);
  }
  // thin utility/legal pages: keep crawlable links but out of the index
  if (NOINDEX.includes(file) && !/name="robots"/.test(h)) h = h.replace('</title>', '</title>\n  <meta name="robots" content="noindex, follow">');

  // landmark for skip link
  if (!/id="main"/.test(h)) h = h.replace(/(<\/nav>\s*)(?![\s\S]*<\/nav>)/, '$1<span id="main"></span>');
  write(file, h);
}

// ---------------------------------------------------------------- sitemap
function sitemap() {
  const pri = f => f === 'index.html' ? '1.0' : /^[a-z]+\.html$/.test(f) && KEYS.includes(f.replace('.html', '')) ? '0.8' : /^(tool|comparison|map|can-you)/.test(f) ? '0.9' : '0.6';
  const urls = htmlFiles().filter(f => !NOINDEX.includes(f)).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b))).map(f => {
    const loc = f === 'index.html' ? HOST + '/' : f === 'blog/index.html' ? HOST + '/blog/' : HOST + '/' + f;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>2026-12-11</lastmod>\n    <priority>${pri(f)}</priority>\n  </url>`;
  });
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  return urls.length;
}

// ---------------------------------------------------------------- run
for (const k of KEYS) write(k + '.html', statePage(k));
write('index.html', homePage());
// inject the static tables into comparison.html
if (fs.existsSync('comparison.html')) {
  write('comparison.html', read('comparison.html').replace(/<!--STATIC-START-->[\s\S]*?<!--STATIC-END-->/, () => comparisonBlock()));
}
for (const f of htmlFiles()) if (!KEYS.includes(f.replace('.html', '')) || f.includes('/')) normalize(f);
// state pages: normalize only the canonical/links already correct, but still strip duplicates
for (const k of KEYS) normalize(k + '.html');
console.log('sitemap urls:', sitemap());
