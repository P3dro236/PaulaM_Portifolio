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

export function registerTier4Tests(test) {
  test('T4-01', { tier: 4, feature: 'F1-F10', title: 'Fashion Recruiter / Curator full desktop tour (1440x900)' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, {
      width: 1440,
      height: 900,
      scrollAll: false,
      clearTelemetry: true,
    });

    const heroText = await ctx.cdp.callFunction(() => document.getElementById('hero')?.innerText || '');
    assert.match(heroText, /PAULA\s*M\.?\s*MIOTTO/i);

    const jumps = ['#cartela', '#colecao-oi27', '#fiore-destate', '#raizes-vivas', '#acessorios'];
    for (const href of jumps) {
      await ctx.cdp.clickSelector(`#hero a[href="${href}"]`);
      const targetId = href.slice(1);
      await ctx.cdp.waitFor((id) => {
        const el = document.getElementById(id);
        return Boolean(el && el.getBoundingClientRect().top < window.innerHeight * 0.8);
      }, { timeoutMs: 3000 }, targetId);
      await ctx.cdp.callFunction(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await new Promise((r) => setTimeout(r, 80));
    }

    await ctx.cdp.scrollFullPage();
    const audit = await ctx.cdp.callFunction(() => {
      const ids = ['hero', 'cartela', 'colecao-oi27', 'fiore-destate', 'raizes-vivas', 'acessorios', 'contato'];
      const stuck = ids.filter((id) => Number.parseFloat(getComputedStyle(document.getElementById(id)).opacity) < 0.99);
      const brokenImgs = Array.from(document.images).filter((i) => !i.complete || i.naturalWidth === 0).length;
      const overflow = document.documentElement.scrollWidth > 1440;
      const hasSobre = Boolean(document.getElementById('sobre'));
      const footer = document.querySelector('footer')?.innerText || '';
      return { stuck, brokenImgs, overflow, hasSobre, footer };
    });

    assert.equal(audit.stuck.length, 0, `Sections stuck invisible: ${audit.stuck.join(', ')}`);
    assert.equal(audit.brokenImgs, 0, 'All images must load cleanly');
    assert.ok(!audit.overflow, 'Zero horizontal overflow at 1440px');
    assert.equal(audit.hasSobre, false, '#sobre remains hidden while disabled');
    assert.includes(audit.footer, 'PAULA M.MIOTTO');

    const tel = ctx.cdp.getTelemetry();
    assert.equal(tel.consoleErrors.length + tel.exceptions.length + tel.httpErrors.length + tel.networkFailures.length, 0);
  });

  test('T4-02', { tier: 4, feature: 'F1,F5,F6,F10', title: 'Art Director inspecting O-I 27 + Fiore technical sheets & 11-photo Lookbook (1280x800)' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1280, height: 800, scrollAll: true });

    // Inspect O-I 27 /01 -> /04
    await openLookCard(ctx.cdp, 'colecao-oi27', 1);
    for (let i = 1; i <= 4; i += 1) {
      const dlg = await getDialogInfo(ctx.cdp);
      assert.includes(dlg.text, `/0${i}`);
      assert.ok(dlg.images.every((im) => im.complete && im.naturalWidth > 0), `O-I 27 /0${i} broken image`);
      if (i === 4) {
        assert.ok(dlg.images.some((im) => im.src.includes('look-04-miniatura')));
        assert.ok(!dlg.images.some((im) => im.src.includes('look-04-tecnico')));
      }
      if (i < 4) await clickDialogControl(ctx.cdp, 'next');
    }
    await ensureDialogClosed(ctx.cdp);

    // Inspect Fiore /02 (100% Linho)
    const fiore2 = await openLookCard(ctx.cdp, 'fiore-destate', 2);
    assert.includes(fiore2.text, '100% Linho');
    await ensureDialogClosed(ctx.cdp);

    // Inspect Fiore Lookbook 01/11 -> 11/11
    const firstLbCoords = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#fiore-destate img[src*="editorial-01"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(firstLbCoords);
    await ctx.cdp.clickPoint(firstLbCoords.x, firstLbCoords.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });

    for (let i = 1; i <= 11; i += 1) {
      await waitForDialogImages(ctx.cdp);
      const lb = await getDialogInfo(ctx.cdp);
      const pad = String(i).padStart(2, '0');
      assert.match(lb.text, new RegExp(`\\b0?${i}\\s*\\/\\s*11\\b`));
      assert.ok(lb.images.some((im) => im.src.includes(`editorial-${pad}`) && im.naturalWidth > 0));
      if (i < 11) await ctx.cdp.dispatchKey('ArrowRight');
    }
    await ensureDialogClosed(ctx.cdp);
  });

  test('T4-03', { tier: 4, feature: 'F4,F10', title: 'Color & Literary Concept Reviewer exploring all 9 I/26 Pantones (1280x800)' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1280, height: 800, scrollAll: true });
    await ctx.cdp.clickSelector('nav a[href="#cartela"]');

    await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('cartela');
      for (const b of sec?.querySelectorAll('button') || []) {
        if (/poema|justificativa|ler|expandir/i.test(b.innerText || '') && b.getAttribute('aria-expanded') === 'false') {
          b.click();
        }
      }
    });

    const pantones = [
      ['Monument', '17-4405', '#7B7C7E', 'vazio'],
      ['Marshmallow', '11-4300', '#EFEBE2', 'vazio'],
      ['Tiramisu', '19-1233', '#633E30', 'entrega amorosa'],
      ['Space Sand', '20-0035', '#C09F73', 'humildade'],
      ['Aventurine', '19-5421', '#044F47', 'nutrição espiritual'],
      ['Pageant Blue', '19-4111', '#1C2740', 'solidão acolhedora'],
      ['Biking Red', '19-1860', '#761A29', 'existência humana'],
      ['Black 6 C', '#101820', '#101820', 'existência humana'],
      ['Peach Powder', '14-1312', '#E3BDB1', 'sem medo'],
    ];

    for (const [name, code, hex, meaning] of pantones) {
      const coords = await ctx.cdp.callFunction((pName) => {
        const sec = document.getElementById('cartela');
        const btn = Array.from(sec?.querySelectorAll('button, [role="button"]') || []).find((b) =>
          `${b.innerText} ${b.getAttribute('aria-label') || ''}`.toLowerCase().includes(pName.toLowerCase())
        );
        if (!btn) return null;
        btn.scrollIntoView({ behavior: 'instant', block: 'center' });
        const r = btn.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, name);
      assert.ok(coords, `Pantone ${name} button missing`);
      await ctx.cdp.clickPoint(coords.x, coords.y);
      await new Promise((r) => setTimeout(r, 80));
      const text = await ctx.cdp.callFunction(() => document.getElementById('cartela')?.innerText || '');
      assert.includes(text, name);
      assert.includes(text.toUpperCase(), code.toUpperCase());
      assert.includes(text.toUpperCase(), hex);
      assert.match(text, new RegExp(meaning, 'i'));
    }

    const moodboardLoaded = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#cartela img[src*="moodboard-clarice"]');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    assert.ok(moodboardLoaded);
  });

  test('T4-04', { tier: 4, feature: 'F1,F7,F8,F9,F10', title: 'Mobile Portfolio Visitor journey at 375x812' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 375, height: 812, scrollAll: true });

    const toggle = await ctx.cdp.callFunction(() => {
      const nav = document.querySelector('nav');
      const btn = Array.from(nav?.querySelectorAll('button') || []).find((b) =>
        (b.innerText || '').trim().toUpperCase() !== 'PM' && b.getBoundingClientRect().width > 0
      );
      if (!btn) return null;
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(toggle);
    await ctx.cdp.clickPoint(toggle.x, toggle.y);
    await new Promise((r) => setTimeout(r, 100));

    const raizesLink = await ctx.cdp.callFunction(() => {
      const a = Array.from(document.querySelectorAll('nav a[href="#raizes-vivas"], [role="dialog"] a[href="#raizes-vivas"]')).find(
        (el) => el.getBoundingClientRect().width > 0
      );
      if (!a) return null;
      const r = a.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(raizesLink);
    await ctx.cdp.clickPoint(raizesLink.x, raizesLink.y);
    await new Promise((r) => setTimeout(r, 200));

    const kaftanClick = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#raizes-vivas img[src*="peca-manequim"]');
      const trigger = img?.closest('button, [role="button"], a') || img;
      if (!trigger) return null;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = trigger.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(kaftanClick);
    await ctx.cdp.clickPoint(kaftanClick.x, kaftanClick.y);
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await ensureDialogClosed(ctx.cdp);

    const accText = await ctx.cdp.callFunction(() => document.getElementById('acessorios')?.innerText || '');
    assert.includes(accText, 'Bucket Hat');
    assert.includes(accText, 'Bolsa Autoral em Courino');
    const scan = await scanPrivacyMaskPixels(ctx.cdp);
    assert.greaterThan(scan.matchingPixels, 300);

    const copyBtn = await ctx.cdp.callFunction(() => {
      const btn = Array.from(document.querySelectorAll('#contato button')).find((b) =>
        /copiar|copy|contatodimiotto/i.test(`${b.innerText} ${b.getAttribute('aria-label') || ''}`)
      );
      if (!btn) return null;
      btn.scrollIntoView({ behavior: 'instant', block: 'center' });
      const r = btn.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    assert.ok(copyBtn);
    await ctx.cdp.clickPoint(copyBtn.x, copyBtn.y);
    await ctx.cdp.waitFor(() => /copiad|copied/i.test(document.getElementById('contato')?.innerText || ''), { timeoutMs: 2500 });

    const overflow = await ctx.cdp.callFunction(() => document.documentElement.scrollWidth <= 375);
    assert.ok(overflow, 'Zero mobile horizontal overflow');
  });

  test('T4-05', { tier: 4, feature: 'F1,F5,F6,F10', title: 'Keyboard-Only & Reduced-Motion Visitor workflow (1280x800)' }, async (ctx) => {
    await ctx.cdp.setViewport(1280, 800);
    await ctx.cdp.setReducedMotion(true);
    await ctx.cdp.navigate(ctx.targetUrl);
    await ctx.cdp.scrollFullPage();
    await ctx.cdp.callFunction(() => window.scrollTo({ top: 0, behavior: 'instant' }));

    // Tab across nav links
    for (let i = 0; i < 4; i += 1) {
      await ctx.cdp.dispatchKey('Tab');
    }
    const navFocused = await ctx.cdp.callFunction(() => Boolean(document.querySelector('nav')?.contains(document.activeElement)));
    assert.ok(navFocused, 'Tab navigation reaches <nav> controls');

    // Focus Look /01 trigger and open via Enter
    const focusedCard = await ctx.cdp.callFunction(() => {
      const sec = document.getElementById('colecao-oi27');
      const card = Array.from(sec?.querySelectorAll('button, [role="button"]') || []).find((el) =>
        (el.innerText || '').includes('/01') || Boolean(el.querySelector('img[src*="look-01-croqui"]'))
      );
      if (!card) return false;
      card.scrollIntoView({ behavior: 'instant', block: 'center' });
      card.focus();
      return document.activeElement === card;
    });
    assert.ok(focusedCard, 'Could not focus O-I 27 /01 look trigger');
    await ctx.cdp.dispatchKey('Enter');
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });

    // Tab stays inside modal, Escape closes and restores focus
    await ctx.cdp.dispatchKey('Tab');
    const trapped = await ctx.cdp.callFunction(() => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)));
    assert.ok(trapped, 'Focus trapped inside modal');
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500 });

    // Trigger Lookbook lightbox via keyboard and step ArrowRight/ArrowLeft/Escape
    const focusedLb = await ctx.cdp.callFunction(() => {
      const img = document.querySelector('#fiore-destate img[src*="editorial-01"]');
      const trigger = img?.closest('button, [role="button"], a');
      if (!trigger) return false;
      trigger.scrollIntoView({ behavior: 'instant', block: 'center' });
      trigger.focus();
      return document.activeElement === trigger;
    });
    assert.ok(focusedLb, 'Could not focus Lookbook 01/11 trigger');
    await ctx.cdp.dispatchKey('Enter');
    await ctx.cdp.waitFor(() => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')), { timeoutMs: 3000 });
    await ctx.cdp.dispatchKey('ArrowRight');
    const lb2 = await getDialogInfo(ctx.cdp);
    assert.match(lb2.text, /\b0?2\s*\/\s*11\b/);
    await ctx.cdp.dispatchKey('ArrowLeft');
    const lb1 = await getDialogInfo(ctx.cdp);
    assert.match(lb1.text, /\b0?1\s*\/\s*11\b/);
    await ctx.cdp.dispatchKey('Escape');
    await ctx.cdp.waitFor(() => !document.querySelector('[role="dialog"]'), { timeoutMs: 2500 });
    await ctx.cdp.setReducedMotion(false);
  });

  test('T4-06', { tier: 4, feature: 'F3,F8,F9,F10', title: 'Compliance, Privacy & Attribution full site audit' }, async (ctx) => {
    await ensureFreshPage(ctx.cdp, ctx.targetUrl, { width: 1440, height: 900, scrollAll: true });

    const scan = await scanPrivacyMaskPixels(ctx.cdp);
    assert.ok(scan.found && scan.loaded && scan.matchingPixels > 300, 'Child face privacy mask verified');

    const audit = await ctx.cdp.callFunction(() => {
      const footer = document.querySelector('footer');
      const footerLinks = footer ? Array.from(footer.querySelectorAll('a[href="https://github.com/P3dro236"]')) : [];
      const outsideGithub = Array.from(document.querySelectorAll('a[href*="github.com" i], a[href*="P3dro236" i]')).filter(
        (a) => !footer || !footer.contains(a)
      );
      const pdfControls = Array.from(document.querySelectorAll('a[href], button')).filter((el) => {
        const href = (el.getAttribute('href') || '').toLowerCase();
        const txt = (el.innerText || '').toLowerCase();
        return href.endsWith('.pdf') || el.hasAttribute('download') || /\bpdf\b/.test(txt);
      });
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll('footer').forEach((f) => f.remove());
      return {
        footerLinkCount: footerLinks.length,
        footerLinkRel: footerLinks[0]?.getAttribute('rel') || '',
        footerLinkTarget: footerLinks[0]?.getAttribute('target') || '',
        outsideGithubCount: outsideGithub.length,
        outsideP3droText: /P3dro236/i.test(clone.innerText || ''),
        pdfCount: pdfControls.length,
        bodyText: document.body.innerText || '',
      };
    });

    assert.equal(audit.footerLinkCount, 1);
    assert.equal(audit.footerLinkTarget, '_blank');
    assert.includes(audit.footerLinkRel, 'noopener');
    assert.includes(audit.footerLinkRel, 'noreferrer');
    assert.equal(audit.outsideGithubCount, 0);
    assert.ok(!audit.outsideP3droText);
    assert.equal(audit.pdfCount, 0);
    assert.notIncludes(audit.bodyText, 'Jefferson Rocha');
    assert.notIncludes(audit.bodyText, 'Tecendo a Esperança');
  });
}
