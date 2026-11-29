import {
  assert,
  clickDialogControl,
  ensureDialogClosed,
  ensureFreshPage,
  getDialogInfo,
  openLookCard,
  scanPrivacyMaskPixels,
  waitForDialogImages,
} from '../lib/assertions.mjs';

async function ensureDesktop(ctx) {
  if (ctx.state.lastMode !== 'tier2-desktop') {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, {
      width: 1440,
      height: 900,
      scrollAll: true,
      clearTelemetry: false,
    });
    ctx.state.lastMode = 'tier2-desktop';
  }
  await ensureDialogClosed(ctx.cdp);
}

async function clickAnchorAndWaitScroll(cdp, linkSelector, targetSectionId) {
  await cdp.clickSelector(linkSelector);
  await cdp.waitFor(
    (secId) => {
      const el = document.getElementById(secId);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.75 && r.bottom > 40;
    },
    { timeoutMs: 3000, intervalMs: 80, message: `Section #${targetSectionId} did not scroll into viewport after clicking ${linkSelector}` },
    targetSectionId
  );
}

async function openMobileDrawer(cdp) {
  await cdp.setViewport(375, 812);
  await cdp.callFunction(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await new Promise((r) => setTimeout(r, 100));
  if (await isMobileDrawerOpen(cdp)) {
    return;
  }

  const btnRect = await cdp.callFunction(() => {
    const nav = document.querySelector('nav');
    if (!nav) return null;
    const buttons = Array.from(nav.querySelectorAll('button'));
    const toggle = buttons.find((b) => {
      const txt = (b.innerText || '').trim().toUpperCase();
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && txt !== 'PM';
    });
    if (!toggle) return null;
    const r = toggle.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });

  assert.ok(btnRect, 'Could not find visible mobile menu toggle button in <nav> at 375x812');
  await cdp.clickPoint(btnRect.x, btnRect.y);
  await cdp.waitFor(
    () => {
      const nav = document.querySelector('nav');
      const scope = nav || document;
      const links = Array.from(scope.querySelectorAll('a[href="#cartela"], a[href="#contato"]'));
      return links.some((a) => {
        const r = a.getBoundingClientRect();
        const st = getComputedStyle(a);
        return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
      });
    },
    { timeoutMs: 2500, message: 'Mobile drawer links did not become visible after clicking toggle' }
  );
}

async function isMobileDrawerOpen(cdp) {
  return cdp.callFunction(() => {
    const nav = document.querySelector('nav');
    if (!nav) return false;
    const toggle = Array.from(nav.querySelectorAll('button')).find((b) => {
      const txt = (b.innerText || '').trim().toUpperCase();
      return txt !== 'PM' && b.hasAttribute('aria-expanded');
    });
    if (toggle && toggle.getAttribute('aria-expanded') === 'true') {
      return true;
    }
    const links = Array.from(document.querySelectorAll('nav a[href="#contato"]'));
    return links.some((a) => {
      const r = a.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.top >= 40;
    });
  });
}

async function clickCartelaSwatch(cdp, swatchName) {
  const coords = await cdp.callFunction((name) => {
    const sec = document.getElementById('cartela');
    if (!sec) return null;
    const btns = Array.from(sec.querySelectorAll('button, [role="button"]'));
    const match = btns.find((b) => {
      const blob = `${b.innerText || ''} ${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''}`;
      return blob.toLowerCase().includes(name.toLowerCase());
    });
    if (!match) return null;
    match.scrollIntoView({ behavior: 'instant', block: 'center' });
    const r = match.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, swatchName);
  assert.ok(coords, `Pantone swatch "${swatchName}" button not found in #cartela`);
  await cdp.clickPoint(coords.x, coords.y);
  await new Promise((r) => setTimeout(r, 120));
  return cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
}

async function openLookbookPhoto(cdp, itemNumber) {
  await ensureDialogClosed(cdp);
  const pad = String(itemNumber).padStart(2, '0');
  const coords = await cdp.callFunction((numPad) => {
    const sec = document.getElementById('fiore-destate');
    if (!sec) return null;
    const img = sec.querySelector(`img[src*="fiore-destate/lookbook/editorial-${numPad}"]`);
    if (!img) return null;
    const trigger = img.closest('button, [role="button"], a') || img;
    trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
    const r = trigger.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, pad);
  assert.ok(coords, `Lookbook trigger for editorial-${pad} not found`);
  await cdp.clickPoint(coords.x, coords.y);
  await cdp.waitFor(
    () => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')),
    { timeoutMs: 4000, message: `EditorialLightbox did not open for editorial-${pad}` }
  );
  await waitForDialogImages(cdp);
  return getDialogInfo(cdp);
}

export function registerTier2Tests(test) {
  // --- F1: TopNav & Mobile Drawer (11 checks) ---
  test('T2-F1-01', { tier: 2, feature: 'F1', title: 'TopNav omits #sobre link while AboutSection is disabled' }, async (ctx) => {
    await ensureDesktop(ctx);
    const hasSobre = await ctx.cdp.callFunction(() => Boolean(document.querySelector('nav a[href="#sobre"]')));
    assert.equal(hasSobre, false, 'Expected #sobre link to be omitted from TopNav');
  });

  const navTargets = [
    ['T2-F1-02', 'Cartela', '#cartela', 'cartela'],
    ['T2-F1-03', 'O-I 27', '#colecao-oi27', 'colecao-oi27'],
    ['T2-F1-04', 'Fiore', '#fiore-destate', 'fiore-destate'],
    ['T2-F1-05', 'Raízes', '#raizes-vivas', 'raizes-vivas'],
    ['T2-F1-06', 'Acessórios', '#acessorios', 'acessorios'],
    ['T2-F1-07', 'Contato', '#contato', 'contato'],
  ];

  for (const [id, label, href, secId] of navTargets) {
    test(id, { tier: 2, feature: 'F1', title: `Click TopNav "${label}" scrolls to #${secId}` }, async (ctx) => {
      await ensureDesktop(ctx);
      await clickAnchorAndWaitScroll(ctx.cdp, `nav a[href="${href}"]`, secId);
    });
  }

  test('T2-F1-08', { tier: 2, feature: 'F1', title: 'Click PM monogram from #contato scrolls back to top' }, async (ctx) => {
    await ensureDesktop(ctx);
    await clickAnchorAndWaitScroll(ctx.cdp, 'nav a[href="#contato"]', 'contato');
    const pmCoords = await ctx.cdp.callFunction(() => {
      const nav = document.querySelector('nav');
      const ctrl = Array.from(nav.querySelectorAll('a, button')).find((el) =>
        (el.innerText || '').trim().toUpperCase().includes('PM')
      );
      if (!ctrl) return null;
      const r = ctrl.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(pmCoords, 'PM monogram control not found in <nav>');
    await ctx.cdp.clickPoint(pmCoords.x, pmCoords.y);
    await ctx.cdp.waitFor(() => window.scrollY < 50, { timeoutMs: 3000, message: 'Did not scroll back to top after clicking PM' });
  });

  test('T2-F1-09', { tier: 2, feature: 'F1', title: 'Mobile 375x812: opening mobile drawer exposes 6 active section links' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-mobile';
    await openMobileDrawer(ctx.cdp);
    const count = await ctx.cdp.callFunction(() => {
      const hrefs = ['#cartela', '#colecao-oi27', '#fiore-destate', '#raizes-vivas', '#acessorios', '#contato'];
      return hrefs.filter((h) => {
        const els = Array.from(document.querySelectorAll(`nav a[href="${h}"], [role="dialog"] a[href="${h}"]`));
        return els.some((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
      }).length;
    });
    assert.equal(count, 6, 'Expected all 6 active section links visible inside mobile drawer');
  });

  test('T2-F1-10', { tier: 2, feature: 'F1', title: 'Mobile 375x812: Escape closes mobile drawer' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-mobile';
    await openMobileDrawer(ctx.cdp);
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(
      () => {
        const nav = document.querySelector('nav');
        const toggle = Array.from(nav?.querySelectorAll('button') || []).find((b) =>
          (b.innerText || '').trim().toUpperCase() !== 'PM' && b.hasAttribute('aria-expanded')
        );
        if (toggle) return toggle.getAttribute('aria-expanded') === 'false';
        return true;
      },
      { timeoutMs: 2000, message: 'Mobile drawer remained open after Escape' }
    );
    const open = await isMobileDrawerOpen(ctx.cdp);
    assert.ok(!open, 'Expected mobile drawer closed after Escape');
  });

  test('T2-F1-11', { tier: 2, feature: 'F1', title: 'Mobile 375x812: clicking drawer link navigates and closes drawer' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-mobile';
    await openMobileDrawer(ctx.cdp);
    const linkCoords = await ctx.cdp.callFunction(() => {
      const els = Array.from(document.querySelectorAll('nav a[href="#acessorios"], [role="dialog"] a[href="#acessorios"]'));
      const vis = els.find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (!vis) return null;
      const r = vis.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(linkCoords, 'Visible #acessorios link not found in mobile drawer');
    await ctx.cdp.clickPoint(linkCoords.x, linkCoords.y);
    await ctx.cdp.waitFor(
      () => {
        const el = document.getElementById('acessorios');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.8;
      },
      { timeoutMs: 3000, message: 'Did not scroll to #acessorios from mobile drawer' }
    );
    const open = await isMobileDrawerOpen(ctx.cdp);
    assert.ok(!open, 'Expected mobile drawer to auto-close after navigation');
  });

  // --- F2: Hero Curatorial Index (5 checks) ---
  const heroTargets = [
    ['T2-F2-01', '01', '#cartela', 'cartela'],
    ['T2-F2-02', '02', '#colecao-oi27', 'colecao-oi27'],
    ['T2-F2-03', '03', '#fiore-destate', 'fiore-destate'],
    ['T2-F2-04', '04', '#raizes-vivas', 'raizes-vivas'],
    ['T2-F2-05', '05', '#acessorios', 'acessorios'],
  ];

  for (const [id, num, href, secId] of heroTargets) {
    test(id, { tier: 2, feature: 'F2', title: `Click Hero curatorial index ${num} scrolls to #${secId}` }, async (ctx) => {
      await ensureDesktop(ctx);
      await ctx.cdp.callFunction(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await new Promise((r) => setTimeout(r, 80));
      await clickAnchorAndWaitScroll(ctx.cdp, `#hero a[href="${href}"]`, secId);
    });
  }

  // --- F4: Cartela I/26 (6 checks) ---
  test('T2-F4-01', { tier: 2, feature: 'F4', title: 'Click Pantone Monument updates active details' }, async (ctx) => {
    await ensureDesktop(ctx);
    const text = await clickCartelaSwatch(ctx.cdp, 'Monument');
    assert.includes(text, 'Monument');
    assert.includes(text, '17-4405');
    assert.includes(text.toUpperCase(), '#7B7C7E');
    assert.match(text, /vazio/i);
  });

  test('T2-F4-02', { tier: 2, feature: 'F4', title: 'Click Pantone Aventurine updates active details' }, async (ctx) => {
    await ensureDesktop(ctx);
    const text = await clickCartelaSwatch(ctx.cdp, 'Aventurine');
    assert.includes(text, 'Aventurine');
    assert.includes(text, '19-5421');
    assert.includes(text.toUpperCase(), '#044F47');
    assert.includes(text, 'nutrição espiritual');
  });

  test('T2-F4-03', { tier: 2, feature: 'F4', title: 'Click Pantone Biking Red updates active details' }, async (ctx) => {
    await ensureDesktop(ctx);
    const text = await clickCartelaSwatch(ctx.cdp, 'Biking Red');
    assert.includes(text, 'Biking Red');
    assert.includes(text, '19-1860');
    assert.includes(text.toUpperCase(), '#761A29');
    assert.includes(text, 'existência humana');
  });

  test('T2-F4-04', { tier: 2, feature: 'F4', title: 'Click Pantone Peach Powder updates active details' }, async (ctx) => {
    await ensureDesktop(ctx);
    const text = await clickCartelaSwatch(ctx.cdp, 'Peach Powder');
    assert.includes(text, 'Peach Powder');
    assert.includes(text, '14-1312');
    assert.includes(text.toUpperCase(), '#E3BDB1');
    assert.includes(text, 'sem medo');
  });

  test('T2-F4-05', { tier: 2, feature: 'F4', title: 'Keyboard focus + Enter activates Pantone swatch' }, async (ctx) => {
    await ensureDesktop(ctx);
    const focused = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      const btn = Array.from(sec?.querySelectorAll('button, [role="button"]') || []).find((b) =>
        `${b.innerText} ${b.getAttribute('aria-label') || ''}`.includes('Tiramisu')
      );
      if (!btn) return false;
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      btn.focus();
      return document.activeElement === btn;
    });
    assert.ok(focused, 'Could not focus Tiramisu swatch button');
    await ctx.cdp.dispatchKey('Enter');
    await new Promise((r) => setTimeout(r, 100));
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, '19-1233');
    assert.includes(text, 'entrega amorosa');
  });

  test('T2-F4-06', { tier: 2, feature: 'F4', title: 'Poem and Justificativa full texts can be read/expanded' }, async (ctx) => {
    await ensureDesktop(ctx);
    await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      if (!sec) return;
      const toggles = Array.from(sec.querySelectorAll('button')).filter((b) =>
        /poema|justificativa|ler|expandir|ver/i.test(b.innerText || '')
      );
      for (const t of toggles) {
        if (t.getAttribute('aria-expanded') === 'false' || !sec.innerText.includes('trezentos e sessenta e cinco dias')) {
          t.click();
        }
      }
    });
    await new Promise((r) => setTimeout(r, 120));
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, 'trezentos e sessenta e cinco dias', 'Full Clarice Lispector poem');
    assert.includes(text, 'vestir não apenas o corpo', 'Full Justificativa');
  });

  // --- F5: Capsule O-I 27 LookDetailModal (7 checks) ---
  test('T2-F5-01', { tier: 2, feature: 'F5', title: 'Open O-I 27 Look /01 in LookDetailModal' }, async (ctx) => {
    await ensureDesktop(ctx);
    const dlg = await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    assert.includes(dlg.text, '/01');
    assert.includes(dlg.text, '100% couro natural de origem animal');
    assert.includes(dlg.text, '98% Algodão, 2% Elastano');
    const hasTecnico = dlg.images.some((i) => i.src.includes('look-01-tecnico') && i.naturalWidth > 0);
    assert.ok(hasTecnico, 'Expected loaded look-01-tecnico inside modal');
  });

  test('T2-F5-02', { tier: 2, feature: 'F5', title: 'Step Next from O-I 27 /01 to /02' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    const dlg = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(dlg.text, '/02');
    assert.includes(dlg.text, 'macacão preto');
    assert.includes(dlg.text, '98% Algodão, 2% Elastano');
    assert.ok(dlg.images.some((i) => i.src.includes('look-02-tecnico') && i.naturalWidth > 0), 'Expected look-02-tecnico');
  });

  test('T2-F5-03', { tier: 2, feature: 'F5', title: 'Step Next to O-I 27 /03' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 2);
    const dlg = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(dlg.text, '/03');
    assert.includes(dlg.text, 'blusa transpassada em azul-marinho');
    assert.includes(dlg.text, '100% Algodão');
    assert.ok(dlg.images.some((i) => i.src.includes('look-03-tecnico') && i.naturalWidth > 0), 'Expected look-03-tecnico');
  });

  test('T2-F5-04', { tier: 2, feature: 'F5', title: 'O-I 27 /04 displays look-04-miniatura and NO look-04-tecnico' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 3);
    const dlg = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(dlg.text, '/04');
    assert.includes(dlg.text, 'amarelo-ocre');
    const hasMini = dlg.images.some((i) => i.src.includes('look-04-miniatura') && i.naturalWidth > 0);
    const hasTec = dlg.images.some((i) => i.src.includes('look-04-tecnico'));
    assert.ok(hasMini, 'Expected loaded look-04-miniatura on O-I 27 /04');
    assert.ok(!hasTec, 'O-I 27 /04 must NOT render look-04-tecnico');
  });

  test('T2-F5-05', { tier: 2, feature: 'F5', title: 'Step Prev from O-I 27 /04 returns to /03' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 4);
    const dlg = await clickDialogControl(ctx.cdp, 'prev');
    assert.includes(dlg.text, '/03');
    assert.includes(dlg.text, 'blusa transpassada em azul-marinho');
  });

  test('T2-F5-06', { tier: 2, feature: 'F5', title: 'Escape closes O-I 27 LookDetailModal and restores focus' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500, message: 'Modal did not close on Escape' });
    const restoredInSection = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('colecao-oi27');
      return Boolean(sec && document.activeElement && sec.contains(document.activeElement));
    });
    assert.ok(restoredInSection, 'Expected keyboard focus restored inside #colecao-oi27 after Escape');
  });

  test('T2-F5-07', { tier: 2, feature: 'F5', title: 'Clicking backdrop overlay closes O-I 27 LookDetailModal' }, async (ctx) => {
    await ensureDesktop(ctx);
    const dlg = await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    await ctx.cdp.clickPoint(dlg.backdropPoint.x, dlg.backdropPoint.y);
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500, message: 'Modal did not close on backdrop click' });
  });

  // --- F6: Fiore D' Estate LookDetailModal + EditorialLightbox (8 checks) ---
  test('T2-F6-01', { tier: 2, feature: 'F6', title: 'Open Fiore Look /01 in LookDetailModal' }, async (ctx) => {
    await ensureDesktop(ctx);
    const dlg = await openLookCard(ctx.cdp, 'fiore-destate', 1);
    assert.includes(dlg.text, '/01');
    assert.includes(dlg.text, 'top vermelho');
    assert.includes(dlg.text, '96% Poliéster, 4% Elastano');
    assert.includes(dlg.text, '100% Poliéster');
    assert.ok(dlg.images.some((i) => i.src.includes('fiore-destate/look-01-tecnico') && i.naturalWidth > 0), 'Fiore look-01-tecnico');
  });

  test('T2-F6-02', { tier: 2, feature: 'F6', title: 'Cycle Fiore Looks /01 -> /02 -> /03 -> /04 with exact compositions' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'fiore-destate', 1);
    const d2 = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(d2.text, '100% Linho');
    assert.ok(d2.images.some((i) => i.src.includes('look-02-tecnico') && i.naturalWidth > 0));

    const d3 = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(d3.text, '100% Poliéster');
    assert.ok(d3.images.some((i) => i.src.includes('look-03-tecnico') && i.naturalWidth > 0));

    const d4 = await clickDialogControl(ctx.cdp, 'next');
    assert.includes(d4.text, '96% Poliéster, 4% Elastano');
    assert.ok(d4.images.some((i) => i.src.includes('look-04-tecnico') && i.naturalWidth > 0));
  });

  test('T2-F6-03', { tier: 2, feature: 'F6', title: 'Close Fiore LookDetailModal via close button' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'fiore-destate', 1);
    await clickDialogControl(ctx.cdp, 'close');
    const open = await ctx.cdp.callFunction(() => Boolean(document.querySelector('[role="dialog"]')));
    assert.ok(!open, 'Expected Fiore modal closed after clicking close button');
  });

  test('T2-F6-04', { tier: 2, feature: 'F6', title: 'Open Lookbook photo 01/11 in EditorialLightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    const dlg = await openLookbookPhoto(ctx.cdp, 1);
    assert.match(dlg.text, /\b0?1\s*\/\s*11\b/, 'Expected 01 / 11 counter');
    assert.ok(dlg.images.some((i) => i.src.includes('editorial-01') && i.naturalWidth > 0), 'Expected editorial-01 loaded');
  });

  test('T2-F6-05', { tier: 2, feature: 'F6', title: 'ArrowRight in EditorialLightbox advances to 02 / 11' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookbookPhoto(ctx.cdp, 1);
    await ctx.cdp.dispatchKey('ArrowRight');
    await waitForDialogImages(ctx.cdp);
    const dlg = await getDialogInfo(ctx.cdp);
    assert.match(dlg.text, /\b0?2\s*\/\s*11\b/, 'Expected 02 / 11 counter after ArrowRight');
    assert.ok(dlg.images.some((i) => i.src.includes('editorial-02') && i.naturalWidth > 0));
  });

  test('T2-F6-06', { tier: 2, feature: 'F6', title: 'ArrowLeft in EditorialLightbox returns to 01 / 11' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookbookPhoto(ctx.cdp, 2);
    await ctx.cdp.dispatchKey('ArrowLeft');
    await waitForDialogImages(ctx.cdp);
    const dlg = await getDialogInfo(ctx.cdp);
    assert.match(dlg.text, /\b0?1\s*\/\s*11\b/, 'Expected 01 / 11 counter after ArrowLeft');
    assert.ok(dlg.images.some((i) => i.src.includes('editorial-01') && i.naturalWidth > 0));
  });

  test('T2-F6-07', { tier: 2, feature: 'F6', title: 'Lookbook boundary 11/11 + ArrowRight wraps or clamps safely' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookbookPhoto(ctx.cdp, 11);
    await ctx.cdp.dispatchKey('ArrowRight');
    await waitForDialogImages(ctx.cdp);
    const dlg = await getDialogInfo(ctx.cdp);
    assert.ok(dlg.isOpen, 'Lightbox should remain open safely at upper boundary');
    assert.match(dlg.text, /\b(0?1|11)\s*\/\s*11\b/, 'Counter must remain valid (01/11 or 11/11)');
    assert.ok(dlg.images.some((i) => i.naturalWidth > 0), 'Image must remain loaded');
  });

  test('T2-F6-08', { tier: 2, feature: 'F6', title: 'Escape closes Lookbook EditorialLightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookbookPhoto(ctx.cdp, 1);
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500, message: 'Lightbox did not close on Escape' });
  });

  // --- F7: Raízes Vivas EditorialLightbox (3 checks) ---
  test('T2-F7-01', { tier: 2, feature: 'F7', title: 'Click Raízes Vivas croqui/mannequin opens EditorialLightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('raizes-vivas');
      const img = sec?.querySelector('img[src*="raizes-vivas/croqui"], img[src*="raizes-vivas/peca-manequim"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Clickable Raízes Vivas croqui/mannequin trigger not found');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const dlg = await getDialogInfo(ctx.cdp);
    assert.ok(dlg.images.some((i) => i.naturalWidth > 0), 'Expected loaded image inside Raízes Vivas lightbox');
  });

  test('T2-F7-02', { tier: 2, feature: 'F7', title: 'Navigate between Croqui and Mannequin inside Raízes Vivas lightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('raizes-vivas');
      const img = sec?.querySelector('img[src*="raizes-vivas/croqui"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Raízes Vivas croqui trigger missing');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    const d1 = await getDialogInfo(ctx.cdp);
    await ctx.cdp.dispatchKey('ArrowRight');
    await waitForDialogImages(ctx.cdp);
    const d2 = await getDialogInfo(ctx.cdp);
    const srcs = [
      ...d1.images.map((i) => i.src),
      ...d2.images.map((i) => i.src),
    ];
    assert.ok(srcs.some((s) => s.includes('croqui')), 'Expected croqui in Raízes Vivas lightbox');
    assert.ok(srcs.some((s) => s.includes('peca-manequim')), 'Expected peca-manequim in Raízes Vivas lightbox');
  });

  test('T2-F7-03', { tier: 2, feature: 'F7', title: 'Escape closes Raízes Vivas EditorialLightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('raizes-vivas');
      const img = sec?.querySelector('img[src*="raizes-vivas/peca-manequim"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Raízes Vivas mannequin trigger missing');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500 });
  });

  // --- F8: Accessories EditorialLightbox & Privacy Zoom (2 checks) ---
  test('T2-F8-01', { tier: 2, feature: 'F8', title: 'Click accessory photo in #acessorios opens EditorialLightbox' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      const img = sec?.querySelector('img[src*="acessorios/ciao-editorial"], img[src*="acessorios/ciao-produto"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Accessory lightbox trigger not found');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const dlg = await getDialogInfo(ctx.cdp);
    assert.ok(dlg.images.some((i) => i.naturalWidth > 0), 'Accessory image loaded in lightbox');
  });

  test('T2-F8-02', { tier: 2, feature: 'F8', title: 'Privacy image opens in EditorialLightbox with #A29DC0 mask intact' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('acessorios');
      const img = sec?.querySelector('img[src*="alegria-entrega-rosto-tampado"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Privacy image trigger missing');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const scan = await scanPrivacyMaskPixels(ctx.cdp, '[role="dialog"] img[src*="alegria-entrega-rosto-tampado"]');
    assert.ok(scan.found && scan.loaded, 'Privacy image not loaded inside EditorialLightbox');
    assert.greaterThan(scan.matchingPixels, 300, 'Expected #A29DC0 mask inside zoomed privacy image');
    await ensureDialogClosed(ctx.cdp);
  });

  // --- F9: Contact Email Copy (1 check) ---
  test('T2-F9-01', { tier: 2, feature: 'F9', title: 'Click email copy button in #contato displays confirmation' }, async (ctx) => {
    await ensureDesktop(ctx);
    const coords = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('contato');
      const btn = Array.from(sec?.querySelectorAll('button') || []).find((b) =>
        /copiar|copy|e-?mail|contatodimiotto/i.test(`${b.innerText} ${b.getAttribute('aria-label') || ''}`)
      );
      if (!btn) return null;
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'Copy email button not found in #contato');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(
      () => /copiad|copied/i.test(document.getElementById('contato')?.innerText || ''),
      { timeoutMs: 2500, message: 'Email copy feedback text ("Copiado") did not appear' }
    );
  });

  // --- F10: Responsive, A11y & Modals (13 checks) ---
  test('T2-F10-01', { tier: 2, feature: 'F10', title: 'Viewport 375x812: zero horizontal overflow' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-375';
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 375, height: 812, scrollAll: true });
    const dims = await ctx.cdp.callFunction(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.lessThanOrEqual(dims.scrollWidth, 375, `Mobile overflow: scrollWidth=${dims.scrollWidth}`);
  });

  test('T2-F10-02', { tier: 2, feature: 'F10', title: 'Viewport 375x812: 100% of images load with naturalWidth > 0' }, async (ctx) => {
    if (ctx.state.lastMode !== 'tier2-375') {
      ctx.state.lastMode = 'tier2-375';
      await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 375, height: 812, scrollAll: true });
    }
    const broken = await ctx.cdp.callFunction(() =>
      Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'))
    );
    assert.equal(broken.length, 0, `Broken mobile images: ${broken.join(', ')}`);
  });

  test('T2-F10-03', { tier: 2, feature: 'F10', title: 'Viewport 768x1024: zero horizontal overflow' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-768';
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 768, height: 1024, scrollAll: true });
    const dims = await ctx.cdp.callFunction(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.lessThanOrEqual(dims.scrollWidth, 768, `Tablet overflow: scrollWidth=${dims.scrollWidth}`);
  });

  test('T2-F10-04', { tier: 2, feature: 'F10', title: 'Viewport 768x1024: 100% of images load with naturalWidth > 0' }, async (ctx) => {
    if (ctx.state.lastMode !== 'tier2-768') {
      ctx.state.lastMode = 'tier2-768';
      await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 768, height: 1024, scrollAll: true });
    }
    const broken = await ctx.cdp.callFunction(() =>
      Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'))
    );
    assert.equal(broken.length, 0, `Broken tablet images: ${broken.join(', ')}`);
  });

  test('T2-F10-05', { tier: 2, feature: 'F10', title: 'Viewport 1280x800: zero horizontal overflow' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-1280';
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1280, height: 800, scrollAll: true });
    const dims = await ctx.cdp.callFunction(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.lessThanOrEqual(dims.scrollWidth, 1280, `1280px overflow: scrollWidth=${dims.scrollWidth}`);
  });

  test('T2-F10-06', { tier: 2, feature: 'F10', title: 'Viewport 1440x900: zero horizontal overflow' }, async (ctx) => {
    await ensureDesktop(ctx);
    const dims = await ctx.cdp.callFunction(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.lessThanOrEqual(dims.scrollWidth, 1440, `1440px overflow: scrollWidth=${dims.scrollWidth}`);
  });

  test('T2-F10-07', { tier: 2, feature: 'F10', title: 'prefers-reduced-motion: reduce collapses durations and keeps opacity: 1' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-reduced';
    await ctx.cdp.setViewport(1280, 800);
    await ctx.cdp.setReducedMotion(true);
    await ctx.cdp.navigate(ctx.targetUrl);
    await ctx.cdp.scrollFullPage();

    const check = await ctx.cdp.callFunction(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const bodyStyle = getComputedStyle(document.body);
      const parseSec = (val) => {
        if (!val) return 0;
        const first = val.split(',')[0].trim();
        if (first.endsWith('ms')) return Number.parseFloat(first) / 1000;
        return Number.parseFloat(first) || 0;
      };
      const sections = Array.from(document.querySelectorAll('main section, footer'));
      const hidden = sections
        .filter((s) => Number.parseFloat(getComputedStyle(s).opacity) < 0.99)
        .map((s) => s.id || s.tagName);
      return {
        reduced,
        transSec: parseSec(bodyStyle.transitionDuration),
        animSec: parseSec(bodyStyle.animationDuration),
        hidden,
      };
    });
    await ctx.cdp.setReducedMotion(false);
    assert.ok(check.reduced, 'prefers-reduced-motion media query must match');
    assert.lessThanOrEqual(check.transSec, 0.01, 'transitionDuration must collapse under reduced motion');
    assert.lessThanOrEqual(check.animSec, 0.01, 'animationDuration must collapse under reduced motion');
    assert.equal(check.hidden.length, 0, `Sections stuck below opacity 1: ${check.hidden.join(', ')}`);
  });

  test('T2-F10-08', { tier: 2, feature: 'F10', title: 'Modal keyboard Tab focus containment inside [role="dialog"]' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    for (let i = 0; i < 6; i += 1) {
      await ctx.cdp.dispatchKey('Tab');
      const inside = await ctx.cdp.callFunction(() => {
        const dlg = document.querySelector('[role="dialog"]');
        return Boolean(dlg && document.activeElement && dlg.contains(document.activeElement));
      });
      assert.ok(inside, `Focus escaped [role="dialog"] on Tab step ${i + 1}`);
    }
    await ensureDialogClosed(ctx.cdp);
  });

  test('T2-F10-09', { tier: 2, feature: 'F10', title: 'Modal scroll lock engages while open and restores on close' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    const lockedOverflow = await ctx.cdp.callFunction(() => {
      const b = getComputedStyle(document.body).overflow;
      const h = getComputedStyle(document.documentElement).overflow;
      return b === 'hidden' || h === 'hidden';
    });
    assert.ok(lockedOverflow, 'Expected body or html overflow: hidden while modal is open');
    await ensureDialogClosed(ctx.cdp);
    const unlockedOverflow = await ctx.cdp.callFunction(() => {
      const b = getComputedStyle(document.body).overflow;
      const h = getComputedStyle(document.documentElement).overflow;
      return b !== 'hidden' && h !== 'hidden';
    });
    assert.ok(unlockedOverflow, 'Expected body/html overflow unlocked after modal closes');
  });

  test('T2-F10-10', { tier: 2, feature: 'F10', title: 'All images across O-I 27 (/01–/04) and Fiore (/01–/04) LookDetailModals load' }, async (ctx) => {
    await ensureDesktop(ctx);
    const broken = [];
    for (const secId of ['colecao-oi27', 'fiore-destate']) {
      await openLookCard(ctx.cdp, secId, 1);
      for (let i = 1; i <= 4; i += 1) {
        const dlg = await getDialogInfo(ctx.cdp);
        for (const img of dlg.images) {
          if (!img.complete || img.naturalWidth === 0) {
            broken.push(`${secId} #${i}: ${img.src}`);
          }
        }
        if (i < 4) {
          await clickDialogControl(ctx.cdp, 'next');
        }
      }
      await ensureDialogClosed(ctx.cdp);
    }
    assert.equal(broken.length, 0, `Broken modal images: ${broken.join(', ')}`);
  });

  test('T2-F10-11', { tier: 2, feature: 'F10', title: 'All 11 Lookbook images in EditorialLightbox load with clean object-contain' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookbookPhoto(ctx.cdp, 1);
    const errors = [];
    for (let i = 1; i <= 11; i += 1) {
      const dlg = await getDialogInfo(ctx.cdp);
      const mainImg = dlg.images.find((im) => im.src.includes(`editorial-${String(i).padStart(2, '0')}`));
      if (!mainImg || !mainImg.complete || mainImg.naturalWidth === 0) {
        errors.push(`editorial-${i} missing/unloaded`);
      } else if (mainImg.objectFit !== 'contain') {
        errors.push(`editorial-${i} objectFit=${mainImg.objectFit} (expected contain)`);
      }
      if (i < 11) {
        await ctx.cdp.dispatchKey('ArrowRight');
        await waitForDialogImages(ctx.cdp);
      }
    }
    await ensureDialogClosed(ctx.cdp);
    assert.equal(errors.length, 0, `Lookbook lightbox image issues: ${errors.join('; ')}`);
  });

  test('T2-F10-12', { tier: 2, feature: 'F10', title: 'Computed contrast sanity across all 7 active sections' }, async (ctx) => {
    await ensureDesktop(ctx);
    const failures = await ctx.cdp.callFunction(() => {
      const parseRgb = (str) => (str.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const relLum = ([r, g, b]) => {
        const conv = [r, g, b].map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * conv[0] + 0.7152 * conv[1] + 0.0722 * conv[2];
      };
      const ids = ['hero', 'cartela', 'colecao-oi27', 'fiore-destate', 'raizes-vivas', 'acessorios', 'contato'];
      const bad = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) {
          bad.push(`${id}: missing`);
          continue;
        }
        const st = getComputedStyle(el);
        const l1 = relLum(parseRgb(st.color));
        const l2 = relLum(parseRgb(st.backgroundColor));
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) {
          bad.push(`${id}: ratio=${ratio.toFixed(2)} (fg=${st.color}, bg=${st.backgroundColor})`);
        }
      }
      return bad;
    });
    assert.equal(failures.length, 0, `Low contrast sections: ${failures.join('; ')}`);
  });

  test('T2-F10-13', { tier: 2, feature: 'F10', title: 'Every content <img> element has non-empty alt attribute' }, async (ctx) => {
    await ensureDesktop(ctx);
    const missingAlt = await ctx.cdp.callFunction(() => {
      return Array.from(document.images)
        .filter((img) => img.getAttribute('aria-hidden') !== 'true' && !(img.getAttribute('alt') || '').trim())
        .map((img) => img.getAttribute('src') || img.src);
    });
    assert.equal(missingAlt.length, 0, `Images missing non-empty alt: ${missingAlt.join(', ')}`);
  });

  test('T2-F10-14', { tier: 2, feature: 'F10', title: 'Mobile landscape 667x375: all 7 active sections reveal to opacity 1' }, async (ctx) => {
    ctx.state.lastMode = 'tier2-landscape';
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 667, height: 375, scrollAll: true });
    const stuck = await ctx.cdp.callFunction(() => {
      const ids = ['hero', 'cartela', 'colecao-oi27', 'fiore-destate', 'raizes-vivas', 'acessorios', 'contato'];
      return ids.filter((id) => {
        const el = document.getElementById(id);
        return !el || Number.parseFloat(getComputedStyle(el).opacity) < 0.99;
      });
    });
    assert.equal(stuck.length, 0, `Sections stuck invisible at 667x375: ${stuck.join(', ')}`);
  });

  test('T2-F10-15', { tier: 2, feature: 'F10', title: 'LookDetailModal keyboard Enter twice on Next keeps focus on Next and restores focus on Esc' }, async (ctx) => {
    await ensureDesktop(ctx);
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    const focusedNext = await ctx.cdp.callFunction(() => {
      const btn = document.querySelector('[role="dialog"] button[aria-label="Próximo look"]');
      if (!btn) return false;
      btn.focus();
      return document.activeElement === btn;
    });
    assert.ok(focusedNext, 'Could not focus Next button inside LookDetailModal');

    await ctx.cdp.dispatchKey('Enter');
    await waitForDialogImages(ctx.cdp);
    const afterFirst = await ctx.cdp.callFunction(() => ({
      isOpen: Boolean(document.querySelector('[role="dialog"]')),
      activeLabel: document.activeElement?.getAttribute('aria-label') || '',
      text: document.querySelector('[role="dialog"]')?.innerText || '',
    }));
    assert.ok(afterFirst.isOpen, 'Modal closed prematurely after first Enter on Next');
    assert.equal(afterFirst.activeLabel, 'Próximo look', 'Focus was stolen from Next button after first navigation');
    assert.includes(afterFirst.text, '/02', 'Expected Look /02 after first Enter on Next');

    await ctx.cdp.dispatchKey('Enter');
    await waitForDialogImages(ctx.cdp);
    const afterSecond = await ctx.cdp.callFunction(() => ({
      isOpen: Boolean(document.querySelector('[role="dialog"]')),
      activeLabel: document.activeElement?.getAttribute('aria-label') || '',
      text: document.querySelector('[role="dialog"]')?.innerText || '',
    }));
    assert.ok(afterSecond.isOpen, 'Modal closed prematurely after second Enter on Next');
    assert.equal(afterSecond.activeLabel, 'Próximo look', 'Focus was stolen from Next button after second navigation');
    assert.includes(afterSecond.text, '/03', 'Expected Look /03 after second Enter on Next');

    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500 });
    const restored = await ctx.cdp.callFunction(() =>
      Boolean(document.getElementById('colecao-oi27')?.contains(document.activeElement))
    );
    assert.ok(restored, 'Expected trigger focus restored inside #colecao-oi27 after multi-step navigation + Escape');
  });
}
