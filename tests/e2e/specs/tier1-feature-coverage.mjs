import {
  assert,
  ensureDialogClosed,
  ensureFreshPage,
  hexToRgbString,
  openLookCard,
  scanPrivacyMaskPixels,
} from '../lib/assertions.mjs';

const FORBIDDEN_THIRD_PARTY = [
  'Jefferson Rocha',
  'jeffroch4',
  'Tecendo a Esperança',
  'Araújo Jorge',
  'Alexandre Pavão',
  'Projeto Revestreco',
  '90’s sense',
  "90's sense",
  'Búzios da Ancestralidade',
  'Submerso',
  'ACM Models',
  '@neiltonfernandess',
  'Yohji Yamamoto',
  'Constantin Brancusi',
  'my.canva.site',
];

async function ensureTier1Loaded(ctx) {
  if (!ctx.state.tier1Loaded) {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, {
      width: 1440,
      height: 900,
      scrollAll: true,
      clearTelemetry: true,
    });
    ctx.state.tier1Loaded = true;
  }
}

async function checkSectionSwatches(cdp, sectionId, hexes) {
  const expected = hexes.map((h) => ({ hex: h.toUpperCase(), rgb: hexToRgbString(h) }));
  const result = await cdp.callFunction((secId, items) => {
    const sec = document.getElementById(secId);
    if (!sec) return { foundSection: false, missing: items.map((i) => i.hex) };
    const els = Array.from(sec.querySelectorAll('*'));
    const missing = [];
    for (const item of items) {
      const found = els.some((el) => {
        const bg = getComputedStyle(el).backgroundColor;
        if (bg === item.rgb) return true;
        const attrBlob = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.getAttribute('data-hex') || ''} ${el.textContent || ''}`.toUpperCase();
        return attrBlob.includes(item.hex);
      });
      if (!found) missing.push(item.hex);
    }
    return { foundSection: true, missing };
  }, sectionId, expected);

  assert.ok(result.foundSection, `Section #${sectionId} not found`);
  assert.equal(result.missing.length, 0, `Missing swatch colors in #${sectionId}: ${result.missing.join(', ')}`);
}

export function registerTier1Tests(test) {
  // --- F1: TopNav ---
  test('T1-F1-01', { tier: 1, feature: 'F1', title: '<html lang> equals pt-BR' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const lang = await ctx.cdp.callFunction(() => document.documentElement.getAttribute('lang'));
    assert.equal(lang, 'pt-BR', 'Document lang attribute');
  });

  test('T1-F1-02', { tier: 1, feature: 'F1', title: 'document.title contains PAULA M.MIOTTO' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const title = await ctx.cdp.callFunction(() => document.title);
    assert.includes(title, 'PAULA M.MIOTTO', 'Document title');
  });

  test('T1-F1-03', { tier: 1, feature: 'F1', title: '<nav> exists and displays PM monogram control' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const hasPm = await ctx.cdp.callFunction(() => {
      const nav = document.querySelector('nav');
      if (!nav) return false;
      const controls = Array.from(nav.querySelectorAll('a, button'));
      return controls.some((el) => (el.innerText || '').trim().toUpperCase().includes('PM'));
    });
    assert.ok(hasPm, 'Expected visible PM monogram link/button inside <nav>');
  });

  test('T1-F1-04', { tier: 1, feature: 'F1', title: '<nav> contains all 6 active section anchor hrefs (omits hidden #sobre)' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const expectedHrefs = ['#cartela', '#colecao-oi27', '#fiore-destate', '#raizes-vivas', '#acessorios', '#contato'];
    const result = await ctx.cdp.callFunction((hrefs) => {
      const nav = document.querySelector('nav');
      if (!nav) return { missing: hrefs, hasSobre: false };
      return {
        missing: hrefs.filter((href) => !nav.querySelector(`a[href="${href}"]`)),
        hasSobre: Boolean(nav.querySelector('a[href="#sobre"]')),
      };
    }, expectedHrefs);
    assert.equal(result.missing.length, 0, `Missing <nav> anchor links: ${result.missing.join(', ')}`);
    assert.equal(result.hasSobre, false, 'Expected #sobre link to be hidden while AboutSection is disabled');
  });

  // --- F2: HeroSection ---
  test('T1-F2-01', { tier: 1, feature: 'F2', title: '#hero displays PAULA M.MIOTTO in display heading' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const heroHeading = await ctx.cdp.callFunction(() => {
      const hero = document.getElementById('hero');
      if (!hero) return null;
      const h1 = hero.querySelector('h1') || document.querySelector('h1');
      return h1 ? h1.innerText : hero.innerText;
    });
    assert.ok(heroHeading, '#hero not found');
    assert.match(heroHeading.replace(/\s+/g, ' '), /PAULA\s*M\.?\s*MIOTTO/i, 'Hero h1/display text');
  });

  test('T1-F2-02', { tier: 1, feature: 'F2', title: '#hero metadata contains PORTFÓLIO, DESIGN DE MODA, GOIÂNIA, GO' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('hero')?.innerText || '');
    assert.match(text, /PORTF[ÓO]LIO/i, '#hero PORTFÓLIO');
    assert.match(text, /DESIGN DE MODA/i, '#hero DESIGN DE MODA');
    assert.match(text, /GOI[ÂA]NIA,\s*GO/i, '#hero GOIÂNIA, GO');
  });

  test('T1-F2-03', { tier: 1, feature: 'F2', title: '#hero Raízes Vivas visual duo (mannequin + croqui) loaded' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const imgs = await ctx.cdp.callFunction(() => {
      const hero = document.getElementById('hero');
      if (!hero) return null;
      const list = Array.from(hero.querySelectorAll('img')).map((i) => ({
        src: i.getAttribute('src') || '',
        loaded: i.complete && i.naturalWidth > 0,
      }));
      return list;
    });
    assert.ok(Array.isArray(imgs), '#hero not found');
    const man = imgs.find((i) => i.src.includes('raizes-vivas/peca-manequim') && i.loaded);
    const croqui = imgs.find((i) => i.src.includes('raizes-vivas/croqui') && i.loaded);
    assert.ok(man, 'Expected loaded raizes-vivas/peca-manequim image in #hero');
    assert.ok(croqui, 'Expected loaded raizes-vivas/croqui image in #hero');
  });

  test('T1-F2-04', { tier: 1, feature: 'F2', title: '#hero interactive curatorial index 01–05 targets all 5 projects' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const targets = ['#cartela', '#colecao-oi27', '#fiore-destate', '#raizes-vivas', '#acessorios'];
    const result = await ctx.cdp.callFunction((hrefs) => {
      const hero = document.getElementById('hero');
      if (!hero) return { ok: false, missing: hrefs, hasNumbers: false };
      const missing = hrefs.filter((h) => !hero.querySelector(`a[href="${h}"]`));
      const text = hero.innerText || '';
      const hasNumbers = ['01', '02', '03', '04', '05'].every((n) => text.includes(n));
      return { ok: missing.length === 0, missing, hasNumbers };
    }, targets);
    assert.ok(result.ok, `Missing Hero curatorial index anchors: ${result.missing.join(', ')}`);
    assert.ok(result.hasNumbers, 'Hero curatorial index must display 01 through 05');
  });

  // --- F3: AboutSection (hidden by default until bio/portrait are provided) ---
  test('T1-F3-01', { tier: 1, feature: 'F3', title: '#sobre section is hidden when ABOUT_SECTION_ENABLED is false' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const exists = await ctx.cdp.callFunction(() => Boolean(document.getElementById('sobre')));
    assert.equal(exists, false, 'Expected #sobre section to be hidden from DOM');
  });

  test('T1-F3-02', { tier: 1, feature: 'F3', title: 'Page displays zero [PENDENTE] notices' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.body.innerText || '');
    assert.notIncludes(text, '[PENDENTE', 'Expected no [PENDENTE] marker visible on page');
  });

  test('T1-F3-03', { tier: 1, feature: 'F3', title: 'Page contains zero Lorem ipsum or invented biography' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.body.innerText || '');
    assert.notMatch(text, /lorem|ipsum|dolor sit amet|5 anos de experi|50 projetos/i, 'No invented bio');
  });

  // --- F4: ColorPaletteSection ---
  test('T1-F4-01', { tier: 1, feature: 'F4', title: '#cartela displays Cartela de Cores and I/26' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, 'Cartela de Cores', '#cartela title');
    assert.includes(text, 'I/26', '#cartela I/26');
  });

  test('T1-F4-02', { tier: 1, feature: 'F4', title: '#cartela includes Clarice Lispector & poem title' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, 'Clarice Lispector', '#cartela author');
    assert.includes(text, 'Meu Deus, me dê a coragem', '#cartela poem title');
  });

  test('T1-F4-03', { tier: 1, feature: 'F4', title: '#cartela displays synthesis text from PDF p. 5' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, 'vazio, coragem, solidão e plenitude', '#cartela synthesis');
  });

  test('T1-F4-04', { tier: 1, feature: 'F4', title: '#cartela renders moodboard-clarice.png loaded' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const loaded = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#cartela img[src*="cartela-i26/moodboard-clarice"]');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    assert.ok(loaded, 'Expected loaded #cartela img[src*="cartela-i26/moodboard-clarice"]');
  });

  test('T1-F4-05', { tier: 1, feature: 'F4', title: '#cartela lists all 9 Pantone names' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const names = [
      'Monument', 'Marshmallow', 'Tiramisu', 'Space Sand', 'Aventurine',
      'Pageant Blue', 'Biking Red', 'Black 6 C', 'Peach Powder',
    ];
    const missing = await ctx.cdp.callFunction((list) => {
      const sec = document.getElementById('cartela');
      if (!sec) return list;
      const blob = `${sec.innerText} ${Array.from(sec.querySelectorAll('button, [aria-label]')).map((e) => e.getAttribute('aria-label') || '').join(' ')}`;
      return list.filter((n) => !blob.includes(n));
    }, names);
    assert.equal(missing.length, 0, `Missing Pantone names in #cartela: ${missing.join(', ')}`);
  });

  test('T1-F4-06', { tier: 1, feature: 'F4', title: '#cartela lists all 9 Pantone codes' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const codes = ['17-4405', '11-4300', '19-1233', '20-0035', '19-5421', '19-4111', '19-1860', '#101820', '14-1312'];
    const missing = await ctx.cdp.callFunction((list) => {
      const sec = document.getElementById('cartela');
      if (!sec) return list;
      const blob = `${sec.innerText} ${Array.from(sec.querySelectorAll('button, [aria-label]')).map((e) => e.getAttribute('aria-label') || '').join(' ')}`.toUpperCase();
      return list.filter((c) => !blob.includes(c.toUpperCase()));
    }, codes);
    assert.equal(missing.length, 0, `Missing Pantone codes in #cartela: ${missing.join(', ')}`);
  });

  test('T1-F4-07', { tier: 1, feature: 'F4', title: '#cartela renders all 9 Pantone hex colors' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    await checkSectionSwatches(ctx.cdp, 'cartela', [
      '#7B7C7E', '#EFEBE2', '#633E30', '#C09F73', '#044F47', '#1C2740', '#761A29', '#101820', '#E3BDB1',
    ]);
  });

  // --- F5: CapsuleOI27Section ---
  test('T1-F5-01', { tier: 1, feature: 'F5', title: '#colecao-oi27 displays O-I 27, anos 1970, and Diesel' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('colecao-oi27')?.innerText || '');
    assert.includes(text, 'O-I 27', '#colecao-oi27 O-I 27');
    assert.includes(text, 'anos 1970', '#colecao-oi27 anos 1970');
    assert.includes(text, 'Diesel', '#colecao-oi27 Diesel');
  });

  test('T1-F5-02', { tier: 1, feature: 'F5', title: '#colecao-oi27 renders all 8 collection swatch hexes' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    await checkSectionSwatches(ctx.cdp, 'colecao-oi27', [
      '#262626', '#1F2C3E', '#666769', '#B4B7B8', '#573A1E', '#253458', '#313D25', '#CF9F22',
    ]);
  });

  test('T1-F5-03', { tier: 1, feature: 'F5', title: '#colecao-oi27 renders moodboard-diesel & denim-ref loaded' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const m = document.querySelector('#colecao-oi27 img[src*="colecao-oi27/moodboard-diesel"]');
      const d = document.querySelector('#colecao-oi27 img[src*="colecao-oi27/denim-ref"]');
      return {
        moodboard: Boolean(m && m.complete && m.naturalWidth > 0),
        denim: Boolean(d && d.complete && d.naturalWidth > 0),
      };
    });
    assert.ok(res.moodboard, 'Expected loaded moodboard-diesel image in #colecao-oi27');
    assert.ok(res.denim, 'Expected loaded denim-ref image in #colecao-oi27');
  });

  test('T1-F5-04', { tier: 1, feature: 'F5', title: '#colecao-oi27 renders 4 look cards (/01–/04) and 4 croquis' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('colecao-oi27');
      if (!sec) return { ok: false };
      const text = sec.innerText || '';
      const labels = ['/01', '/02', '/03', '/04'].filter((l) => text.includes(l));
      const croquis = [1, 2, 3, 4].filter((n) => {
        const img = sec.querySelector(`img[src*="look-0${n}-croqui"]`);
        return Boolean(img && img.complete && img.naturalWidth > 0);
      });
      return { ok: true, labels, croquis };
    });
    assert.ok(res.ok, '#colecao-oi27 missing');
    assert.equal(res.labels.length, 4, `Expected /01-/04 labels, found ${res.labels.join(', ')}`);
    assert.equal(res.croquis.length, 4, `Expected 4 loaded croquis, found ${res.croquis.length}`);
  });

  test('T1-F5-05', { tier: 1, feature: 'F5', title: '#colecao-oi27 displays faithful textile compositions' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    let blob = await ctx.cdp.callFunction(() => document.getElementById('colecao-oi27')?.innerText || '');
    const required = ['100% couro natural de origem animal', '98% Algodão, 2% Elastano', '100% Algodão'];
    if (required.some((r) => !blob.includes(r))) {
      const dlg1 = await openLookCard(ctx.cdp, 'colecao-oi27', 1);
      blob += ` ${dlg1.text}`;
      const dlg3 = await openLookCard(ctx.cdp, 'colecao-oi27', 3);
      blob += ` ${dlg3.text}`;
      await ensureDialogClosed(ctx.cdp);
    }
    for (const comp of required) {
      assert.includes(blob, comp, `#colecao-oi27 composition "${comp}"`);
    }
  });

  // --- F6: FioreEstateSection ---
  test('T1-F6-01', { tier: 1, feature: 'F6', title: '#fiore-destate displays P-V 27, Fiore D, verão europeu' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('fiore-destate')?.innerText || '');
    assert.includes(text, 'P-V 27', '#fiore-destate P-V 27');
    assert.includes(text, 'Fiore D', '#fiore-destate title');
    assert.includes(text, 'verão europeu', '#fiore-destate concept');
  });

  test('T1-F6-02', { tier: 1, feature: 'F6', title: '#fiore-destate renders all 8 collection swatch hexes' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    await checkSectionSwatches(ctx.cdp, 'fiore-destate', [
      '#C50B07', '#F7EA7D', '#B37877', '#F7C1C0', '#F9F5E0', '#F1E5BF', '#88A5C7', '#FEFEFE',
    ]);
  });

  test('T1-F6-03', { tier: 1, feature: 'F6', title: '#fiore-destate Part A reference images loaded' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('fiore-destate');
      if (!sec) return { ok: false };
      const check = (part) => {
        const img = sec.querySelector(`img[src*="${part}"]`);
        return Boolean(img && img.complete && img.naturalWidth > 0);
      };
      return {
        ok: true,
        moodboard: check('fiore-destate/moodboard-verao'),
        cetim: check('fiore-destate/cetim-ref'),
        flor: check('fiore-destate/flor-azul'),
      };
    });
    assert.ok(res.ok, '#fiore-destate missing');
    assert.ok(res.moodboard, 'moodboard-verao loaded');
    assert.ok(res.cetim, 'cetim-ref loaded');
    assert.ok(res.flor, 'flor-azul loaded');
  });

  test('T1-F6-04', { tier: 1, feature: 'F6', title: '#fiore-destate Part A renders 4 look cards & 4 croquis' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('fiore-destate');
      if (!sec) return { ok: false };
      const text = sec.innerText || '';
      const labels = ['/01', '/02', '/03', '/04'].filter((l) => text.includes(l));
      const croquis = [1, 2, 3, 4].filter((n) => {
        const img = sec.querySelector(`img[src*="fiore-destate/look-0${n}-croqui"]`);
        return Boolean(img && img.complete && img.naturalWidth > 0);
      });
      return { ok: true, labels, croquis };
    });
    assert.ok(res.ok, '#fiore-destate missing');
    assert.equal(res.labels.length, 4, 'Fiore /01-/04 labels');
    assert.equal(res.croquis.length, 4, 'Fiore 4 croquis');
  });

  test('T1-F6-05', { tier: 1, feature: 'F6', title: '#fiore-destate Part B Lookbook cover & intro present' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('fiore-destate');
      if (!sec) return { ok: false };
      const cover = sec.querySelector('img[src*="fiore-destate/lookbook/capa"]');
      return {
        ok: true,
        coverLoaded: Boolean(cover && cover.complete && cover.naturalWidth > 0),
        text: sec.innerText || '',
      };
    });
    assert.ok(res.ok && res.coverLoaded, 'Expected loaded fiore-destate/lookbook/capa image');
    assert.includes(res.text, 'fotografias editoriais', 'Lookbook intro text');
  });

  test('T1-F6-06', { tier: 1, feature: 'F6', title: '#fiore-destate Part B renders 11 unique lookbook photos 01/11–11/11' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('fiore-destate');
      if (!sec) return { ok: false };
      const text = sec.innerText || '';
      const missingLabels = [];
      const missingImgs = [];
      for (let i = 1; i <= 11; i += 1) {
        const pad = String(i).padStart(2, '0');
        if (!text.includes(`${pad}/11`)) missingLabels.push(`${pad}/11`);
        const img = sec.querySelector(`img[src*="fiore-destate/lookbook/editorial-${pad}"]`);
        if (!img || !img.complete || img.naturalWidth === 0) missingImgs.push(`editorial-${pad}`);
      }
      return { ok: true, missingLabels, missingImgs };
    });
    assert.ok(res.ok, '#fiore-destate missing');
    assert.equal(res.missingLabels.length, 0, `Missing lookbook labels: ${res.missingLabels.join(', ')}`);
    assert.equal(res.missingImgs.length, 0, `Missing/unloaded lookbook images: ${res.missingImgs.join(', ')}`);
  });

  // --- F7: RaizesVivasSection ---
  test('T1-F7-01', { tier: 1, feature: 'F7', title: '#raizes-vivas displays Look Conceitual, / 26, Raízes Vivas' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('raizes-vivas')?.innerText || '');
    assert.includes(text, 'Look Conceitual', '#raizes-vivas Look Conceitual');
    assert.match(text, /\/\s*26/, '#raizes-vivas / 26');
    assert.includes(text, 'Raízes Vivas', '#raizes-vivas title');
  });

  test('T1-F7-02', { tier: 1, feature: 'F7', title: '#raizes-vivas displays concept & 100% Algodão cru' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('raizes-vivas')?.innerText || '');
    assert.includes(text, 'cultura afro-brasileira', '#raizes-vivas concept');
    assert.includes(text, 'kaftan', '#raizes-vivas kaftan');
    assert.includes(text, '100% Algodão cru', '#raizes-vivas composition');
  });

  test('T1-F7-03', { tier: 1, feature: 'F7', title: '#raizes-vivas renders all 4 earth swatch hexes' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    await checkSectionSwatches(ctx.cdp, 'raizes-vivas', ['#3F2B24', '#573622', '#D2CAAE', '#FEFEFE']);
  });

  test('T1-F7-04', { tier: 1, feature: 'F7', title: '#raizes-vivas renders all 8 visual assets loaded' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const names = [
      'ref-editorial', 'grafismo-terracota', 'simbolos-adinkra', 'arvore-espiral',
      'croqui', 'tecido-algodao-cru', 'figuras-estilizadas', 'peca-manequim',
    ];
    const missing = await ctx.cdp.callFunction((list) => {
      const sec = document.getElementById('raizes-vivas');
      if (!sec) return list;
      return list.filter((n) => {
        const img = sec.querySelector(`img[src*="raizes-vivas/${n}"]`);
        return !(img && img.complete && img.naturalWidth > 0);
      });
    }, names);
    assert.equal(missing.length, 0, `Missing/unloaded Raízes Vivas assets: ${missing.join(', ')}`);
  });

  // --- F8: AccessoriesSection ---
  test('T1-F8-01', { tier: 1, feature: 'F8', title: '#acessorios exists with Acessórios and / 25–26 markers' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('acessorios')?.innerText || '');
    assert.includes(text, 'Acessórios', '#acessorios title');
    assert.match(text, /\/\s*25/, '#acessorios / 25');
    assert.match(text, /26/, '#acessorios / 26');
  });

  test('T1-F8-02', { tier: 1, feature: 'F8', title: '#acessorios Band 1 Alegria em cores & assets' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      if (!sec) return { ok: false };
      const imgs = ['alegria-ilustra-azul', 'alegria-ilustra-vichy', 'alegria-entrega-rosto-tampado'];
      const missing = imgs.filter((n) => {
        const img = sec.querySelector(`img[src*="acessorios/${n}"]`);
        return !(img && img.complete && img.naturalWidth > 0);
      });
      return { ok: true, text: sec.innerText || '', missing };
    });
    assert.ok(res.ok, '#acessorios missing');
    assert.includes(res.text, 'Alegria em cores', 'Band 1 title');
    assert.includes(res.text, '100% Algodão', 'Band 1 composition');
    assert.includes(res.text, 'creche', 'Band 1 description');
    assert.equal(res.missing.length, 0, `Missing Alegria assets: ${res.missing.join(', ')}`);
  });

  test('T1-F8-03', { tier: 1, feature: 'F8', title: '#acessorios Band 2 /// Bucket Hat title & assets' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      if (!sec) return { ok: false };
      const missing = ['bucket-manequim', 'bucket-editorial'].filter((n) => {
        const img = sec.querySelector(`img[src*="acessorios/${n}"]`);
        return !(img && img.complete && img.naturalWidth > 0);
      });
      const headings = Array.from(sec.querySelectorAll('h3')).map((h) => h.innerText.replace(/\s+/g, ' ').trim());
      return { ok: true, text: sec.innerText || '', missing, headings };
    });
    assert.ok(res.ok, '#acessorios missing');
    assert.ok(res.headings.some((h) => h.includes('///') && h.includes('Bucket Hat')), '/// Bucket Hat heading');
    assert.includes(res.text, '100% Algodão', 'Bucket Hat composition');
    assert.includes(res.text, 'hospital oncológico', 'Bucket Hat description');
    assert.equal(res.missing.length, 0, `Missing Bucket Hat assets: ${res.missing.join(', ')}`);
  });

  test('T1-F8-04', { tier: 1, feature: 'F8', title: '#acessorios Band 3 Bolsa CIAO! & assets' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      if (!sec) return { ok: false };
      const missing = ['ciao-produto', 'ciao-editorial'].filter((n) => {
        const img = sec.querySelector(`img[src*="acessorios/${n}"]`);
        return !(img && img.complete && img.naturalWidth > 0);
      });
      return { ok: true, text: sec.innerText || '', missing };
    });
    assert.ok(res.ok, '#acessorios missing');
    assert.includes(res.text, 'Bolsa CIAO!', 'Bolsa CIAO! title');
    assert.includes(res.text, '100% Algodão', 'Bolsa CIAO! composition');
    assert.includes(res.text, 'cultura italiana', 'Bolsa CIAO! description');
    assert.equal(res.missing.length, 0, `Missing Bolsa CIAO! assets: ${res.missing.join(', ')}`);
  });

  test('T1-F8-05', { tier: 1, feature: 'F8', title: '#acessorios Band 4 /// Bolsa Autoral em Courino & assets' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      if (!sec) return { ok: false };
      const missing = ['courino-produto', 'courino-editorial'].filter((n) => {
        const img = sec.querySelector(`img[src*="acessorios/${n}"]`);
        return !(img && img.complete && img.naturalWidth > 0);
      });
      const headings = Array.from(sec.querySelectorAll('h3')).map((h) => h.innerText.replace(/\s+/g, ' ').trim());
      return { ok: true, text: sec.innerText || '', missing, headings };
    });
    assert.ok(res.ok, '#acessorios missing');
    assert.ok(
      res.headings.some((h) => h.includes('///') && h.includes('Bolsa Autoral em Courino')),
      '/// Bolsa Autoral em Courino heading'
    );
    assert.includes(res.text, '100% Poliéster, PU', 'Courino composition');
    assert.includes(res.text, 'minimalista e funcional', 'Courino description');
    assert.equal(res.missing.length, 0, `Missing Courino assets: ${res.missing.join(', ')}`);
  });

  test('T1-F8-06', { tier: 1, feature: 'F8', title: 'Child face privacy mask (#A29DC0) verified via canvas pixel scan' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const scan = await scanPrivacyMaskPixels(ctx.cdp);
    assert.ok(scan.found && scan.loaded, `Privacy asset missing or unloaded: ${JSON.stringify(scan)}`);
    assert.greaterThan(scan.matchingPixels, 300, `Expected #A29DC0 privacy circle pixel cluster, found ${scan.matchingPixels}`);
  });

  // --- F9: ContactSection ---
  test('T1-F9-01', { tier: 1, feature: 'F9', title: '#contato displays confirmed contatodimiott0@gmail.com' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('contato');
      if (!sec) return { ok: false };
      return {
        ok: true,
        text: sec.innerText || '',
        hasMailto: Boolean(sec.querySelector('a[href*="contatodimiott0@gmail.com"]')),
      };
    });
    assert.ok(res.ok, '#contato missing');
    assert.includes(res.text, 'contatodimiott0@gmail.com', '#contato email text');
    assert.ok(res.hasMailto, 'Expected mailto:contatodimiott0@gmail.com link in #contato');
  });

  test('T1-F9-02', { tier: 1, feature: 'F9', title: '#contato has no pending email verification notice' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.getElementById('contato')?.innerText || '');
    assert.notIncludes(text, '[PENDENTE', 'Expected no [PENDENTE] verification notice in #contato');
    assert.notIncludes(text, 'contatodimiotto@gmail.com', 'Old unconfirmed spelling should not appear');
  });

  test('T1-F9-03', { tier: 1, feature: 'F9', title: '#contato displays Instagram @di_miotto link' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const link = document.querySelector('#contato a[href*="instagram.com/di_miotto"]');
      return link ? { href: link.getAttribute('href'), text: link.innerText } : null;
    });
    assert.ok(res, 'Expected Instagram @di_miotto link in #contato');
    assert.includes(res.text, '@di_miotto', 'Instagram handle text');
  });

  test('T1-F9-04', { tier: 1, feature: 'F9', title: '#contato shows Goiânia, GO and zero fake <form>' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('contato');
      if (!sec) return { ok: false };
      return {
        ok: true,
        text: sec.innerText || '',
        formCount: sec.querySelectorAll('form').length,
      };
    });
    assert.ok(res.ok, '#contato missing');
    assert.match(res.text, /Goi[âa]nia,\s*GO/i, '#contato location');
    assert.equal(res.formCount, 0, '#contato must not contain a fake <form>');
  });

  // --- F10: Footer & Global Rules ---
  test('T1-F10-01', { tier: 1, feature: 'F10', title: '<footer> displays PM monogram and PAULA M.MIOTTO' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const text = await ctx.cdp.callFunction(() => document.querySelector('footer')?.innerText || '');
    assert.includes(text, 'PM', '<footer> PM');
    assert.includes(text, 'PAULA M.MIOTTO', '<footer> PAULA M.MIOTTO');
  });

  test('T1-F10-02', { tier: 1, feature: 'F10', title: '<footer> contains exclusive P3dro236 link with secure attributes' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const links = await ctx.cdp.callFunction(() => {
      const footer = document.querySelector('footer');
      if (!footer) return [];
      return Array.from(footer.querySelectorAll('a[href="https://github.com/P3dro236"]')).map((a) => ({
        target: a.getAttribute('target') || '',
        rel: a.getAttribute('rel') || '',
      }));
    });
    assert.equal(links.length, 1, 'Expected exactly 1 link to https://github.com/P3dro236 inside <footer>');
    assert.equal(links[0].target, '_blank', 'Footer GitHub link target');
    assert.includes(links[0].rel, 'noopener', 'Footer GitHub link rel noopener');
    assert.includes(links[0].rel, 'noreferrer', 'Footer GitHub link rel noreferrer');
  });

  test('T1-F10-03', { tier: 1, feature: 'F10', title: 'Zero developer GitHub link or P3dro236 mention outside <footer>' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const violations = await ctx.cdp.callFunction(() => {
      const footer = document.querySelector('footer');
      const badLinks = Array.from(document.querySelectorAll('a[href*="P3dro236" i], a[href*="github.com" i]'))
        .filter((a) => !footer || !footer.contains(a))
        .map((a) => a.getAttribute('href'));
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll('footer').forEach((f) => f.remove());
      const outsideText = clone.innerText || '';
      return {
        badLinks,
        hasP3droText: /P3dro236/i.test(outsideText),
      };
    });
    assert.equal(violations.badLinks.length, 0, `GitHub links outside footer: ${violations.badLinks.join(', ')}`);
    assert.ok(!violations.hasP3droText, 'Found P3dro236 mention outside <footer>');
  });

  test('T1-F10-04', { tier: 1, feature: 'F10', title: 'Zero PDF download links or buttons anywhere' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const pdfHits = await ctx.cdp.callFunction(() => {
      const links = Array.from(document.querySelectorAll('a[href], button'));
      return links
        .filter((el) => {
          const href = (el.getAttribute('href') || '').toLowerCase();
          const hasDownload = el.hasAttribute('download');
          const txt = `${el.innerText || ''} ${el.getAttribute('aria-label') || ''}`.toLowerCase();
          return href.endsWith('.pdf') || href.includes('.pdf?') || hasDownload || /\bpdf\b|baixar.*portf|download.*pdf/i.test(txt);
        })
        .map((el) => el.outerHTML.slice(0, 120));
    });
    assert.equal(pdfHits.length, 0, `Found forbidden PDF/download controls: ${pdfHits.join(' | ')}`);
  });

  test('T1-F10-05', { tier: 1, feature: 'F10', title: 'Zero third-party Academico HTML content or credits' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const bodyBlob = await ctx.cdp.callFunction(() => {
      const hrefs = Array.from(document.querySelectorAll('a[href], img[src]')).map(
        (el) => el.getAttribute('href') || el.getAttribute('src') || ''
      );
      return `${document.body.innerText || ''}\n${hrefs.join('\n')}`;
    });
    for (const forbidden of FORBIDDEN_THIRD_PARTY) {
      assert.notIncludes(bodyBlob.toLowerCase(), forbidden.toLowerCase(), `Third-party string "${forbidden}" leaked`);
    }
  });

  test('T1-F10-06', { tier: 1, feature: 'F10', title: 'Surface background cadence matches editorial tokens' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const expected = [
      { sel: '#hero', rgb: 'rgb(255, 255, 255)' },
      { sel: '#cartela', rgb: 'rgb(16, 24, 32)' },
      { sel: '#colecao-oi27', rgb: 'rgb(255, 255, 255)' },
      { sel: '#fiore-destate', rgb: 'rgb(250, 248, 245)' },
      { sel: '#raizes-vivas', rgb: 'rgb(30, 23, 20)' },
      { sel: '#acessorios', rgb: 'rgb(255, 255, 255)' },
      { sel: '#contato', rgb: 'rgb(250, 248, 245)' },
      { sel: 'footer', rgb: 'rgb(255, 255, 255)' },
    ];
    const actual = await ctx.cdp.callFunction((items) => {
      return items.map((it) => {
        const el = document.querySelector(it.sel);
        return { sel: it.sel, expected: it.rgb, actual: el ? getComputedStyle(el).backgroundColor : null };
      });
    }, expected);
    for (const row of actual) {
      assert.equal(row.actual, row.expected, `Surface background for ${row.sel}`);
    }
  });

  test('T1-F10-07', { tier: 1, feature: 'F10', title: 'Typography families Cormorant Garamond (h1) and Barlow (body)' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const fonts = await ctx.cdp.callFunction(() => {
      const h1 = document.querySelector('h1');
      return {
        h1Font: h1 ? getComputedStyle(h1).fontFamily : '',
        bodyFont: getComputedStyle(document.body).fontFamily,
      };
    });
    assert.match(fonts.h1Font, /Cormorant/i, 'h1 fontFamily');
    assert.match(fonts.bodyFont, /Barlow/i, 'body fontFamily');
  });

  test('T1-F10-08', { tier: 1, feature: 'F10', title: 'All rendered images resolve locally under /assets/' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const bad = await ctx.cdp.callFunction(() => {
      const origin = window.location.origin;
      return Array.from(document.images)
        .map((img) => ({
          rawSrc: img.getAttribute('src') || '',
          resolved: img.currentSrc || img.src || '',
        }))
        .filter((item) => !item.resolved.startsWith(`${origin}/assets/`) && !item.rawSrc.includes('/assets/'));
    });
    assert.equal(bad.length, 0, `Non-local or non-/assets/ images found: ${JSON.stringify(bad)}`);
  });

  test('T1-F10-09', { tier: 1, feature: 'F10', title: '100% of initially rendered <img> elements load with naturalWidth > 0' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const report = await ctx.cdp.callFunction(() => {
      const imgs = Array.from(document.images);
      const broken = imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src') || img.src);
      return { total: imgs.length, broken };
    });
    assert.greaterThan(report.total, 0, 'Expected images in DOM');
    assert.equal(report.broken.length, 0, `Broken/unloaded images: ${report.broken.join(', ')}`);
  });

  test('T1-F10-10', { tier: 1, feature: 'F10', title: 'Zero console errors and zero uncaught page exceptions' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const tel = ctx.cdp.getTelemetry();
    assert.equal(tel.consoleErrors.length, 0, `Console errors: ${JSON.stringify(tel.consoleErrors)}`);
    assert.equal(tel.exceptions.length, 0, `Uncaught exceptions: ${JSON.stringify(tel.exceptions)}`);
    assert.equal(tel.logErrors.length, 0, `Browser log errors: ${JSON.stringify(tel.logErrors)}`);
  });

  test('T1-F10-11', { tier: 1, feature: 'F10', title: 'Zero failed network requests or HTTP >= 400 responses' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const tel = ctx.cdp.getTelemetry();
    assert.equal(tel.networkFailures.length, 0, `Network loading failures: ${JSON.stringify(tel.networkFailures)}`);
    assert.equal(tel.httpErrors.length, 0, `HTTP >= 400 responses: ${JSON.stringify(tel.httpErrors)}`);
  });

  test('T1-F10-12', { tier: 1, feature: 'F10', title: 'Anti-slop check: zero heavy rounded-2xl shadowed card bloat' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const bloated = await ctx.cdp.callFunction(() => {
      const cards = Array.from(document.querySelectorAll('main article, main section button, main section figure, main section [class*="card"]'));
      return cards
        .filter((el) => {
          const st = getComputedStyle(el);
          const radius = Number.parseFloat(st.borderTopLeftRadius) || 0;
          const hasHeavyShadow = st.boxShadow && st.boxShadow !== 'none' && /rgba?\([^)]+,\s*0?\.[1-9]/i.test(st.boxShadow);
          return radius >= 16 && hasHeavyShadow;
        })
        .map((el) => el.tagName);
    });
    assert.equal(bloated.length, 0, `Found rounded-2xl + heavy shadow card bloat: ${bloated.join(', ')}`);
  });

  test('T1-F10-13', { tier: 1, feature: 'F10', title: 'Light swatches (#FEFEFE, #F9F5E0, #EFEBE2) have visible hairline border/outline' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const lightRgbs = ['rgb(254, 254, 254)', 'rgb(249, 245, 224)', 'rgb(239, 235, 226)'];
    const result = await ctx.cdp.callFunction((rgbs) => {
      const sections = ['cartela', 'fiore-destate', 'raizes-vivas'];
      const unbordered = [];
      for (const secId of sections) {
        const sec = document.getElementById(secId);
        if (!sec) continue;
        const els = Array.from(sec.querySelectorAll('*'));
        for (const el of els) {
          const st = getComputedStyle(el);
          if (!rgbs.includes(st.backgroundColor)) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0 || rect.width > 200 || rect.height > 200) continue;
          const bw = Number.parseFloat(st.borderTopWidth) || 0;
          const ow = Number.parseFloat(st.outlineWidth) || 0;
          const bTransparent = st.borderTopColor === 'rgba(0, 0, 0, 0)' || st.borderTopColor === 'transparent';
          const oTransparent = st.outlineColor === 'rgba(0, 0, 0, 0)' || st.outlineColor === 'transparent';
          const hasRing = st.boxShadow && st.boxShadow !== 'none';
          const ok = (bw >= 1 && !bTransparent) || (ow >= 1 && !oTransparent) || hasRing;
          if (!ok) {
            unbordered.push({ secId, bg: st.backgroundColor, w: rect.width, h: rect.height });
          }
        }
      }
      return unbordered;
    }, lightRgbs);
    assert.equal(result.length, 0, `Light swatches missing border/outline: ${JSON.stringify(result)}`);
  });

  test('T1-F10-14', { tier: 1, feature: 'F10', title: 'Zero infinite CSS animations (unslop rule)' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const infiniteEls = await ctx.cdp.callFunction(() => {
      return Array.from(document.querySelectorAll('*'))
        .filter((el) => {
          const st = getComputedStyle(el);
          return st.animationName !== 'none' && st.animationIterationCount === 'infinite';
        })
        .map((el) => `${el.tagName}#${el.id || ''}`);
    });
    assert.equal(infiniteEls.length, 0, `Elements with infinite CSS animations: ${infiniteEls.join(', ')}`);
  });

  test('T1-F10-15', { tier: 1, feature: 'F10', title: '#cartela dark-surface contrast check (light text on #101820)' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      if (!sec) return null;
      const st = getComputedStyle(sec);
      const m = st.color.match(/\d+/g).map(Number);
      const lum = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      return { bg: st.backgroundColor, color: st.color, lum };
    });
    assert.ok(res, '#cartela missing');
    assert.equal(res.bg, 'rgb(16, 24, 32)', '#cartela obsidian background');
    assert.greaterThan(res.lum, 0.7, `#cartela text luminance (${res.lum}) must be light`);
  });

  test('T1-F10-16', { tier: 1, feature: 'F10', title: '#raizes-vivas dark-surface contrast check (light text on #1E1714)' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('raizes-vivas');
      if (!sec) return null;
      const st = getComputedStyle(sec);
      const m = st.color.match(/\d+/g).map(Number);
      const lum = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      return { bg: st.backgroundColor, color: st.color, lum };
    });
    assert.ok(res, '#raizes-vivas missing');
    assert.equal(res.bg, 'rgb(30, 23, 20)', '#raizes-vivas earth background');
    assert.greaterThan(res.lum, 0.7, `#raizes-vivas text luminance (${res.lum}) must be light`);
  });

  test('T1-F10-17', { tier: 1, feature: 'F10', title: 'Editorial chapter indices 01–05 and season tags present' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const missing = await ctx.cdp.callFunction(() => {
      const checks = [
        { id: 'cartela', num: '01', season: 'I/26' },
        { id: 'colecao-oi27', num: '02', season: 'O-I 27' },
        { id: 'fiore-destate', num: '03', season: 'P-V 27' },
        { id: 'raizes-vivas', num: '04', season: '26' },
        { id: 'acessorios', num: '05', season: '25' },
      ];
      return checks.filter((c) => {
        const text = document.getElementById(c.id)?.innerText || '';
        return !text.includes(c.num) || !text.includes(c.season);
      });
    });
    assert.equal(missing.length, 0, `Sections missing index/season header: ${JSON.stringify(missing)}`);
  });

  test('T1-F10-18', { tier: 1, feature: 'F10', title: 'Single-page integrity: pathname stays / across anchor navigation' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    await ctx.cdp.clickSelector('nav a[href="#cartela"]');
    const pathname = await ctx.cdp.callFunction(() => window.location.pathname);
    assert.equal(pathname, '/', 'Expected single-page pathname to stay /');
  });

  test('T1-F10-19', { tier: 1, feature: 'F10', title: 'Semantic landmarks (<nav>, <main>, <footer>) and single <h1>' }, async (ctx) => {
    await ensureTier1Loaded(ctx);
    const res = await ctx.cdp.callFunction(() => ({
      nav: document.querySelectorAll('nav').length,
      main: document.querySelectorAll('main').length,
      footer: document.querySelectorAll('footer').length,
      h1: document.querySelectorAll('h1').length,
    }));
    assert.greaterThan(res.nav, 0, 'Expected <nav> landmark');
    assert.equal(res.main, 1, 'Expected single <main> landmark');
    assert.equal(res.footer, 1, 'Expected single <footer> landmark');
    assert.equal(res.h1, 1, 'Expected exactly 1 <h1> heading');
  });
}
