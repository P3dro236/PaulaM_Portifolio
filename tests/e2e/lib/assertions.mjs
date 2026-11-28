import fs from 'node:fs';
import path from 'node:path';

export class AssertionError extends Error {
  constructor(message, details = undefined) {
    super(message);
    this.name = 'AssertionError';
    this.details = details;
  }
}

export const assert = {
  ok(condition, message, details) {
    if (!condition) {
      throw new AssertionError(message || 'Expected condition to be truthy', details);
    }
  },

  equal(actual, expected, message) {
    if (actual !== expected) {
      throw new AssertionError(
        `${message || 'Expected strict equality'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
        { actual, expected }
      );
    }
  },

  notEqual(actual, unexpected, message) {
    if (actual === unexpected) {
      throw new AssertionError(
        `${message || 'Expected inequality'}: value was ${JSON.stringify(actual)}`,
        { actual, unexpected }
      );
    }
  },

  includes(haystack, needle, message) {
    const source = typeof haystack === 'string' ? haystack : JSON.stringify(haystack);
    if (!source || !source.includes(needle)) {
      throw new AssertionError(
        `${message || 'Expected substring'}: missing ${JSON.stringify(needle)}`,
        { needle, sample: source ? source.slice(0, 240) : source }
      );
    }
  },

  notIncludes(haystack, needle, message) {
    const source = typeof haystack === 'string' ? haystack : JSON.stringify(haystack);
    if (source && source.includes(needle)) {
      throw new AssertionError(
        `${message || 'Expected substring to be absent'}: found ${JSON.stringify(needle)}`,
        { needle }
      );
    }
  },

  match(value, regex, message) {
    const str = String(value ?? '');
    if (!regex.test(str)) {
      throw new AssertionError(
        `${message || 'Expected pattern match'}: ${regex.toString()} did not match ${JSON.stringify(str.slice(0, 200))}`,
        { pattern: regex.toString() }
      );
    }
  },

  notMatch(value, regex, message) {
    const str = String(value ?? '');
    if (regex.test(str)) {
      throw new AssertionError(
        `${message || 'Expected pattern NOT to match'}: ${regex.toString()} matched`,
        { pattern: regex.toString() }
      );
    }
  },

  greaterThan(actual, threshold, message) {
    if (!(typeof actual === 'number' && actual > threshold)) {
      throw new AssertionError(
        `${message || 'Expected > threshold'}: expected > ${threshold}, got ${actual}`,
        { actual, threshold }
      );
    }
  },

  lessThanOrEqual(actual, threshold, message) {
    if (!(typeof actual === 'number' && actual <= threshold)) {
      throw new AssertionError(
        `${message || 'Expected <= threshold'}: expected <= ${threshold}, got ${actual}`,
        { actual, threshold }
      );
    }
  },
};

export function createTestRegistry() {
  const tests = [];

  function test(id, meta, fn) {
    tests.push({
      id,
      tier: meta.tier,
      feature: meta.feature,
      title: meta.title,
      fn,
    });
  }

  return { tests, test };
}

export async function runTestList(tests, ctx, { onResult } = {}) {
  const results = [];
  const suiteStart = Date.now();

  for (const tc of tests) {
    const start = Date.now();
    let status = 'passed';
    let error = null;

    try {
      await tc.fn(ctx);
    } catch (err) {
      status = 'failed';
      error = {
        message: err?.message || String(err),
        details: err?.details ?? null,
      };
    }

    const durationMs = Date.now() - start;
    const record = {
      id: tc.id,
      tier: tc.tier,
      feature: tc.feature,
      title: tc.title,
      status,
      durationMs,
      error,
    };
    results.push(record);
    if (onResult) {
      onResult(record);
    }
  }

  const totalDurationMs = Date.now() - suiteStart;
  return { results, totalDurationMs };
}

export function buildSummary(results, totalDurationMs) {
  const byTier = {};
  let passed = 0;
  let failed = 0;

  for (const r of results) {
    if (r.status === 'passed') {
      passed += 1;
    } else {
      failed += 1;
    }
    const key = String(r.tier);
    if (!byTier[key]) {
      byTier[key] = { total: 0, passed: 0, failed: 0 };
    }
    byTier[key].total += 1;
    if (r.status === 'passed') {
      byTier[key].passed += 1;
    } else {
      byTier[key].failed += 1;
    }
  }

  return {
    total: results.length,
    passed,
    failed,
    durationMs: totalDurationMs,
    byTier,
  };
}

export function generateJsonReport({ results, summary, meta, telemetry }) {
  return JSON.stringify(
    {
      timestamp: meta.timestamp,
      mode: meta.mode,
      targetUrl: meta.targetUrl,
      tierFilter: meta.tierFilter,
      summary,
      telemetry,
      tests: results,
    },
    null,
    2
  );
}

export function generateMarkdownReport({ results, summary, meta, telemetry }) {
  const lines = [];
  lines.push('# E2E Test Report — Paula M. Miotto Portfolio');
  lines.push('');
  lines.push(`- **Timestamp:** ${meta.timestamp}`);
  lines.push(`- **Mode:** ${meta.mode}`);
  lines.push(`- **Target URL:** ${meta.targetUrl}`);
  lines.push(`- **Tier Filter:** ${meta.tierFilter}`);
  lines.push(`- **Result:** ${summary.passed}/${summary.total} passed (${summary.failed} failed) in ${summary.durationMs} ms`);
  lines.push('');
  lines.push('## Tier Breakdown');
  lines.push('');
  lines.push('| Tier | Total | Passed | Failed |');
  lines.push('|---|---:|---:|---:|');
  for (const [tier, stats] of Object.entries(summary.byTier).sort((a, b) => Number(a[0]) - Number(b[0]))) {
    lines.push(`| Tier ${tier} | ${stats.total} | ${stats.passed} | ${stats.failed} |`);
  }
  lines.push('');
  lines.push('## Telemetry Summary');
  lines.push('');
  lines.push(`- Console Errors: ${telemetry.consoleErrors.length}`);
  lines.push(`- Uncaught Exceptions: ${telemetry.exceptions.length}`);
  lines.push(`- Browser Log Errors: ${telemetry.logErrors.length}`);
  lines.push(`- Network Loading Failures: ${telemetry.networkFailures.length}`);
  lines.push(`- HTTP >= 400 Responses: ${telemetry.httpErrors.length}`);

  if (telemetry.httpErrors.length > 0) {
    lines.push('');
    lines.push('### HTTP Error Details');
    for (const item of telemetry.httpErrors) {
      lines.push(`- \`${item.status}\` ${item.url} (${item.type || 'unknown'})`);
    }
  }
  if (telemetry.networkFailures.length > 0) {
    lines.push('');
    lines.push('### Network Failure Details');
    for (const item of telemetry.networkFailures) {
      lines.push(`- ${item.url || '(unknown url)'}: ${item.errorText}`);
    }
  }
  if (telemetry.consoleErrors.length > 0 || telemetry.exceptions.length > 0 || telemetry.logErrors.length > 0) {
    lines.push('');
    lines.push('### Runtime / Console Error Details');
    for (const item of telemetry.consoleErrors) {
      lines.push(`- [console.error] ${item.text}`);
    }
    for (const item of telemetry.exceptions) {
      lines.push(`- [exception] ${item.description || item.text}`);
    }
    for (const item of telemetry.logErrors) {
      lines.push(`- [log.error] ${item.text} (${item.url || 'no-url'})`);
    }
  }

  const failures = results.filter((r) => r.status === 'failed');
  if (failures.length > 0) {
    lines.push('');
    lines.push('## Failed Tests');
    lines.push('');
    lines.push('| ID | Tier | Feature | Title | Error |');
    lines.push('|---|---|---|---|---|');
    for (const f of failures) {
      const msg = (f.error?.message || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
      lines.push(`| ${f.id} | ${f.tier} | ${f.feature} | ${f.title} | ${msg} |`);
    }
  }

  lines.push('');
  lines.push('## Executed Tests');
  lines.push('');
  lines.push('| ID | Tier | Feature | Status | Duration (ms) | Title |');
  lines.push('|---|:---:|---|---:|---:|---|');
  for (const r of results) {
    const badge = r.status === 'passed' ? 'PASS' : 'FAIL';
    lines.push(`| ${r.id} | ${r.tier} | ${r.feature} | ${badge} | ${r.durationMs} | ${r.title} |`);
  }

  return `${lines.join('\n')}\n`;
}

export function writeReportFile(filePath, content) {
  const resolved = path.resolve(filePath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, content, 'utf8');
}

// --- Shared Opaque-Box UI Helpers for Tiers 1-4 ---

export function hexToRgbString(hex) {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

export async function ensureFreshPage(cdp, targetUrl, { width = 1440, height = 900, scrollAll = false, clearTelemetry = false } = {}) {
  await cdp.setReducedMotion(false);
  await cdp.setViewport(width, height);
  if (clearTelemetry) {
    cdp.clearTelemetry();
  }
  await cdp.navigate(targetUrl);
  await cdp.waitFor(
    () => Boolean(document.body && document.body.innerText.trim().length > 0),
    { timeoutMs: 8000, message: 'Page body remained empty after navigation' }
  );
  if (scrollAll) {
    await cdp.scrollFullPage();
    await cdp.callFunction(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await new Promise((r) => setTimeout(r, 100));
  }
}

export async function ensureDialogClosed(cdp) {
  const open = await cdp.callFunction(() => Boolean(document.querySelector('[role="dialog"]')));
  if (open) {
    await cdp.dispatchKey('Escape');
    await new Promise((r) => setTimeout(r, 120));
    const stillOpen = await cdp.callFunction(() => Boolean(document.querySelector('[role="dialog"]')));
    if (stillOpen) {
      await cdp.callFunction(() => {
        const dlg = document.querySelector('[role="dialog"]');
        if (!dlg) return;
        const btn = Array.from(dlg.querySelectorAll('button')).find((b) =>
          /fechar|close|×|✕/i.test(`${b.getAttribute('aria-label') || ''} ${b.innerText || ''}`)
        );
        if (btn) btn.click();
      });
      await new Promise((r) => setTimeout(r, 120));
    }
  }
}

export async function getDialogInfo(cdp) {
  return cdp.callFunction(() => {
    const dlg = document.querySelector('[role="dialog"][aria-modal="true"]') || document.querySelector('[role="dialog"]');
    if (!dlg) return { isOpen: false };
    const buttons = Array.from(dlg.querySelectorAll('button')).map((b) => {
      const r = b.getBoundingClientRect();
      return {
        label: `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.innerText || ''}`.trim(),
        disabled: b.disabled || b.getAttribute('aria-disabled') === 'true',
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        width: r.width,
        height: r.height,
      };
    });
    const imgs = Array.from(dlg.querySelectorAll('img')).map((img) => {
      const style = getComputedStyle(img);
      return {
        src: img.getAttribute('src') || '',
        currentSrc: img.currentSrc || img.src || '',
        alt: img.getAttribute('alt') || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        objectFit: style.objectFit,
      };
    });

    // Find a safe backdrop point outside any inner card panel
    const dlgRect = dlg.getBoundingClientRect();
    let backdropPoint = { x: 8, y: 8 };
    const innerPanel = dlg.querySelector('[data-dialog-panel], article, section') || dlg.firstElementChild;
    if (innerPanel && innerPanel !== dlg) {
      const pr = innerPanel.getBoundingClientRect();
      if (pr.left > 12) {
        backdropPoint = { x: Math.max(4, pr.left / 2), y: Math.max(12, dlgRect.top + 20) };
      } else if (pr.top > 12) {
        backdropPoint = { x: Math.max(12, dlgRect.left + 12), y: Math.max(4, pr.top / 2) };
      }
    }

    return {
      isOpen: true,
      role: dlg.getAttribute('role'),
      ariaModal: dlg.getAttribute('aria-modal'),
      text: dlg.innerText || '',
      html: dlg.innerHTML || '',
      activeInsideDialog: dlg.contains(document.activeElement),
      buttons,
      images: imgs,
      backdropPoint,
    };
  });
}

export async function waitForDialogImages(cdp) {
  await cdp.callFunction(async () => {
    const dlg = document.querySelector('[role="dialog"]');
    if (!dlg) return;
    const imgs = Array.from(dlg.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          const t = setTimeout(resolve, 4000);
          const done = () => {
            clearTimeout(t);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        });
      })
    );
  });
}

export async function openLookCard(cdp, sectionId, lookNumber) {
  await ensureDialogClosed(cdp);
  const padded = String(lookNumber).padStart(2, '0');
  const slashLabel = `/${padded}`;
  const coords = await cdp.callFunction((secId, slash, numStr) => {
    const section = document.getElementById(secId);
    if (!section) return null;
    const candidates = Array.from(section.querySelectorAll('button, [role="button"], a'));
    const match = candidates.find((el) => {
      const text = (el.innerText || '').trim();
      const aria = el.getAttribute('aria-label') || '';
      const hasImg = Boolean(el.querySelector(`img[src*="look-${numStr}-croqui"]`));
      return hasImg || text.includes(slash) || aria.includes(slash) || aria.includes(`Look ${numStr}`);
    });
    if (!match) return null;
    match.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
    const r = match.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
  }, sectionId, slashLabel, padded);

  assert.ok(coords && coords.width > 0 && coords.height > 0, `Could not find clickable look card ${slashLabel} in #${sectionId}`);
  await cdp.clickPoint(coords.x, coords.y);
  await cdp.waitFor(
    () => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]')),
    { timeoutMs: 4000, message: `LookDetailModal did not open for ${slashLabel} in #${sectionId}` }
  );
  await waitForDialogImages(cdp);
  return getDialogInfo(cdp);
}

export async function clickDialogControl(cdp, kind) {
  const info = await getDialogInfo(cdp);
  assert.ok(info.isOpen, `Cannot click ${kind} control: no dialog open`);
  let pattern;
  if (kind === 'close') {
    pattern = /fechar|close|×|✕/i;
  } else if (kind === 'next') {
    pattern = /próxim|proximo|next|avançar|seguinte|›|→|>/i;
  } else if (kind === 'prev') {
    pattern = /anterior|prev|voltar|‹|←|</i;
  } else {
    throw new Error(`Unknown dialog control kind: ${kind}`);
  }
  const btn = info.buttons.find((b) => pattern.test(b.label) && b.width > 0 && b.height > 0);
  assert.ok(btn, `Could not find "${kind}" button in dialog. Buttons: ${JSON.stringify(info.buttons.map((b) => b.label))}`);
  await cdp.clickPoint(btn.x, btn.y);
  await new Promise((r) => setTimeout(r, 120));
  await waitForDialogImages(cdp);
  return getDialogInfo(cdp);
}

export async function scanPrivacyMaskPixels(cdp, selector = 'img[src*="alegria-entrega-rosto-tampado"]') {
  return cdp.callFunction(async (sel) => {
    const img = document.querySelector(sel);
    if (!img) return { found: false, reason: 'element-not-found' };
    img.scrollIntoView({ behavior: 'instant', block: 'center' });
    if (!img.complete) {
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 4000);
        img.addEventListener('load', () => { clearTimeout(t); resolve(); }, { once: true });
        img.addEventListener('error', () => { clearTimeout(t); resolve(); }, { once: true });
      });
    }
    if (!img.complete || img.naturalWidth === 0) {
      return { found: true, loaded: false, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight };
    }
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    // Target #A29DC0 -> rgb(162, 157, 192)
    let matchingPixels = 0;
    const tol = 18;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      if (
        Math.abs(data[i] - 162) <= tol &&
        Math.abs(data[i + 1] - 157) <= tol &&
        Math.abs(data[i + 2] - 192) <= tol
      ) {
        matchingPixels += 1;
      }
    }
    const totalPixels = w * h;
    return {
      found: true,
      loaded: true,
      src: img.getAttribute('src') || '',
      naturalWidth: w,
      naturalHeight: h,
      totalPixels,
      matchingPixels,
      ratio: totalPixels > 0 ? matchingPixels / totalPixels : 0,
    };
  }, selector);
}
