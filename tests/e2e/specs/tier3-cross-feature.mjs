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

export function registerTier3Tests(test) {
  test('T3-01', { tier: 3, feature: 'F2+F4', title: 'Hero 01 -> #cartela Aventurine selection -> Poem/Justificativa reader' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    await ctx.cdp.clickSelector('#hero a[href="#cartela"]');
    await ctx.cdp.waitFor(() => {
      const r = document.getElementById('cartela')?.getBoundingClientRect();
      return Boolean(r && r.top < window.innerHeight * 0.75);
    }, { timeoutMs: 3000 });

    const swatchPoint = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      const btn = Array.from(sec?.querySelectorAll('button, [role="button"]') || []).find((b) =>
        `${b.innerText} ${b.getAttribute('aria-label') || ''}`.includes('Aventurine')
      );
      if (!btn) return null;
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(swatchPoint, 'Aventurine swatch button missing');
    await ctx.cdp.clickPoint(swatchPoint.x, swatchPoint.y);

    await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      for (const b of sec?.querySelectorAll('button') || []) {
        if (/poema|justificativa|ler|expandir/i.test(b.innerText || '') && b.getAttribute('aria-expanded') === 'false') {
          b.click();
        }
      }
    });
    const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
    assert.includes(text, '19-5421');
    assert.includes(text, 'nutrição espiritual');
    assert.includes(text, 'Meu Deus, me dê a coragem');
  });

  test('T3-02', { tier: 3, feature: 'F1+F5', title: 'TopNav O-I 27 -> Look /04 miniatura modal -> Esc restores focus' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    await ctx.cdp.clickSelector('nav a[href="#colecao-oi27"]');
    const dlg = await openLookCard(ctx.cdp, 'colecao-oi27', 4);
    assert.includes(dlg.text, '/04');
    assert.ok(dlg.images.some((i) => i.src.includes('look-04-miniatura') && i.naturalWidth > 0), 'Expected miniatura');
    assert.ok(!dlg.images.some((i) => i.src.includes('look-04-tecnico')), 'No tecnico on /04');
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500 });
    const focusedInside = await ctx.cdp.callFunction(() =>
      Boolean(document.getElementById('colecao-oi27')?.contains(document.activeElement))
    );
    assert.ok(focusedInside, 'Focus should restore into #colecao-oi27');
  });

  test('T3-03', { tier: 3, feature: 'F5+F6', title: 'LookDetailModal resets state cleanly between O-I 27 and Fiore' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    const oi = await openLookCard(ctx.cdp, 'colecao-oi27', 4);
    assert.ok(oi.images.some((i) => i.src.includes('look-04-miniatura')));
    await ensureDialogClosed(ctx.cdp);

    const fiore = await openLookCard(ctx.cdp, 'fiore-destate', 2);
    assert.includes(fiore.text, '/02');
    assert.includes(fiore.text, '100% Linho');
    assert.ok(!fiore.images.some((i) => i.src.includes('colecao-oi27')), 'Stale O-I 27 image leaked into Fiore modal');
    await ensureDialogClosed(ctx.cdp);
  });

  test('T3-04', { tier: 3, feature: 'F6A+F6B', title: 'Fiore LookDetailModal -> close -> Lookbook 04/11 EditorialLightbox' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    const lookDlg = await openLookCard(ctx.cdp, 'fiore-destate', 2);
    assert.includes(lookDlg.text, '100% Linho');
    await ensureDialogClosed(ctx.cdp);

    const coords = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#fiore-destate img[src*="editorial-04"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, 'editorial-04 trigger missing');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const lb = await getDialogInfo(ctx.cdp);
    assert.match(lb.text, /\b0?4\s*\/\s*11\b/);
    assert.ok(lb.images.some((i) => i.src.includes('editorial-04') && i.naturalWidth > 0));
    await ensureDialogClosed(ctx.cdp);
  });

  test('T3-05', { tier: 3, feature: 'F2+F7', title: 'Hero Raízes Vivas preview -> index 04 -> #raizes-vivas Croqui × Mannequin lightbox' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    const heroHasKaftan = await ctx.cdp.callFunction(() =>
      Boolean(document.querySelector('#hero img[src*="raizes-vivas/peca-manequim"]'))
    );
    assert.ok(heroHasKaftan, 'Hero must feature Raízes Vivas kaftan');
    await ctx.cdp.clickSelector('#hero a[href="#raizes-vivas"]');
    const coords = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#raizes-vivas img[src*="peca-manequim"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(coords, '#raizes-vivas mannequin trigger missing');
    await ctx.cdp.clickPoint(coords.x, coords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const lb = await getDialogInfo(ctx.cdp);
    assert.ok(lb.images.some((i) => i.src.includes('peca-manequim') && i.naturalWidth > 0));
    await ensureDialogClosed(ctx.cdp);
  });

  test('T3-06', { tier: 3, feature: 'F7+F8', title: '#raizes-vivas lightbox close -> #acessorios lightbox resets gallery items' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });
    const rCoords = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#raizes-vivas img[src*="croqui"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(rCoords);
    await ctx.cdp.clickPoint(rCoords.x, rCoords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"]')), { timeoutMs: 3000 });
    await ensureDialogClosed(ctx.cdp);

    const aCoords = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#acessorios img[src*="alegria-entrega-rosto-tampado"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(aCoords);
    await ctx.cdp.clickPoint(aCoords.x, aCoords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"]')), { timeoutMs: 3000 });
    await waitForDialogImages(ctx.cdp);
    const lb = await getDialogInfo(ctx.cdp);
    assert.ok(lb.images.some((i) => i.src.includes('alegria-entrega-rosto-tampado') && i.naturalWidth > 0));
    assert.ok(!lb.images.some((i) => i.src.includes('raizes-vivas/croqui')), 'Stale Raízes Vivas image leaked');
    await ensureDialogClosed(ctx.cdp);
  });

  test('T3-07', { tier: 3, feature: 'F1+F8+F9', title: 'Mobile drawer (375x812) -> #acessorios privacy -> #contato copy email' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 375, height: 812, scrollAll: true });
    const toggleCoords = await ctx.cdp.callFunction(() => {
      const nav = document.querySelector('nav');
      const btn = Array.from(nav?.querySelectorAll('button') || []).find((b) =>
        (b.innerText || '').trim().toUpperCase() !== 'PM' && b.getBoundingClientRect().width > 0
      );
      if (!btn) return null;
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(toggleCoords, 'Mobile menu toggle missing');
    await ctx.cdp.clickPoint(toggleCoords.x, toggleCoords.y);
    await new Promise((r) => setTimeout(r, 120));

    const accCoords = await ctx.cdp.callFunction(() => {
      const a = Array.from(document.querySelectorAll('nav a[href="#acessorios"], [role="dialog"] a[href="#acessorios"]')).find(
        (el) => el.getBoundingClientRect().width > 0
      );
      if (!a) return null;
      const r = a.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(accCoords, 'Mobile drawer #acessorios link missing');
    await ctx.cdp.clickPoint(accCoords.x, accCoords.y);
    await new Promise((r) => setTimeout(r, 200));

    const overflow = await ctx.cdp.callFunction(() => document.documentElement.scrollWidth <= 375);
    assert.ok(overflow, 'Mobile overflow detected');
    const scan = await scanPrivacyMaskPixels(ctx.cdp);
    assert.greaterThan(scan.matchingPixels, 300, 'Privacy mask intact at 375px');

    const copyBtn = await ctx.cdp.callFunction(() => {
      const btn = Array.from(document.querySelectorAll('#contato button')).find((b) =>
        /copiar|copy|contatodimiotto/i.test(`${b.innerText} ${b.getAttribute('aria-label') || ''}`)
      );
      if (!btn) return null;
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(copyBtn, 'Copy email button missing in #contato');
    await ctx.cdp.clickPoint(copyBtn.x, copyBtn.y);
    await ctx.cdp.waitFor(() => /copiad|copied/i.test(document.getElementById('contato')?.innerText || ''), { timeoutMs: 2500 });
  });

  test('T3-08', { tier: 3, feature: 'F3+F9', title: '#sobre [PENDENTE] and #contato o vs 0 notice remain consistent' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: false });
    const data = await ctx.cdp.callFunction(() => ({
      sobre: document.getElementById('sobre')?.innerText || '',
      contato: document.getElementById('contato')?.innerText || '',
    }));
    assert.includes(data.sobre, '[PENDENTE');
    assert.notMatch(data.sobre, /lorem|ipsum/i);
    assert.match(data.contato, /contatodimiott0|PENDENTE|letra\s*[“"']?o[”"']?.*0|0.*letra\s*[“"']?o[”"']?/i);
  });

  test('T3-09', { tier: 3, feature: 'F9+F10', title: '#contato has only email/@di_miotto/city while <footer> owns exclusive P3dro236' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: false });
    const res = await ctx.cdp.callFunction(() => {
      const contato = document.getElementById('contato');
      const footer = document.querySelector('footer');
      return {
        contatoGithub: contato ? contato.querySelectorAll('a[href*="github.com"], a[href*="P3dro236"]').length : -1,
        contatoPdf: contato ? contato.querySelectorAll('a[href$=".pdf" i], a[download]').length : -1,
        footerGithub: footer ? footer.querySelectorAll('a[href="https://github.com/P3dro236"]').length : 0,
      };
    });
    assert.equal(res.contatoGithub, 0, '#contato must not have GitHub link');
    assert.equal(res.contatoPdf, 0, '#contato must not have PDF link');
    assert.equal(res.footerGithub, 1, '<footer> must have exclusive P3dro236 link');
  });

  test('T3-10', { tier: 3, feature: 'F1+F10', title: 'Footer -> PM monogram return-to-top under prefers-reduced-motion: reduce' }, async (ctx) => {
    await ctx.cdp.setViewport(1280, 800);
    await ctx.cdp.setReducedMotion(true);
    await ctx.cdp.navigate(ctx.targetUrl);
    await ctx.cdp.scrollFullPage();
    const pmCoords = await ctx.cdp.callFunction(() => {
      const nav = document.querySelector('nav');
      const ctrl = Array.from(nav?.querySelectorAll('a, button') || []).find((el) =>
        (el.innerText || '').trim().toUpperCase().includes('PM')
      );
      if (!ctrl) return null;
      const r = ctrl.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(pmCoords);
    await ctx.cdp.clickPoint(pmCoords.x, pmCoords.y);
    await ctx.cdp.waitFor(() => window.scrollY < 50, { timeoutMs: 2000 });
    const heroOpacity = await ctx.cdp.callFunction(() => Number.parseFloat(getComputedStyle(document.getElementById('hero')).opacity));
    await ctx.cdp.setReducedMotion(false);
    assert.equal(heroOpacity, 1, '#hero opacity must be 1');
  });

  test('T3-11', { tier: 3, feature: 'F5+F10', title: 'LookDetailModal at 375x812 fits cleanly with zero horizontal overflow' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 375, height: 812, scrollAll: true });
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    for (let i = 1; i <= 4; i += 1) {
      const overflow = await ctx.cdp.callFunction(() => document.documentElement.scrollWidth <= 375);
      assert.ok(overflow, `Horizontal overflow in LookDetailModal look /0${i} at 375px`);
      if (i < 4) {
        await clickDialogControl(ctx.cdp, 'next');
      }
    }
    await ensureDialogClosed(ctx.cdp);
  });

  test('T3-12', { tier: 3, feature: 'F6+F10', title: 'EditorialLightbox cycles 01/11..11/11 at 768x1024 and 1440x900 cleanly' }, async (ctx) => {
    for (const [w, h] of [[768, 1024], [1440, 900]]) {
      await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: w, height: h, scrollAll: true });
      const coords = await ctx.cdp.callFunction(() => {
        const img = document.querySelector('#fiore-destate img[src*="editorial-01"]');
        const trigger = img?.closest('button, [role="button"], a') || img;
        if (!trigger) return null;
        trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
        const r = trigger.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      assert.ok(coords);
      await ctx.cdp.clickPoint(coords.x, coords.y);
      await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
      for (let i = 1; i <= 11; i += 1) {
        await waitForDialogImages(ctx.cdp);
        const dlg = await getDialogInfo(ctx.cdp);
        const img = dlg.images.find((im) => im.src.includes(`editorial-${String(i).padStart(2, '0')}`));
        assert.ok(img && img.naturalWidth > 0, `editorial-${i} unloaded at ${w}x${h}`);
        assert.equal(img.objectFit, 'contain', `editorial-${i} objectFit at ${w}x${h}`);
        if (i < 11) {
          await ctx.cdp.dispatchKey('ArrowRight');
        }
      }
      await ensureDialogClosed(ctx.cdp);
    }
  });
}
