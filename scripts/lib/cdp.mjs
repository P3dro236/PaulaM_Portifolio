import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';

const DEFAULT_CHROME_PATHS = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

function findChromeBinary() {
  for (const candidate of DEFAULT_CHROME_PATHS) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    `Chrome executable not found. Checked: ${DEFAULT_CHROME_PATHS.join(', ')}`
  );
}

const KEY_DEFS = {
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
  ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  ' ': { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
  Space: { key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' },
};

async function waitForDevToolsPort(chromeProc, userDataDir, stderrChunks, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  const activePortFile = path.join(userDataDir, 'DevToolsActivePort');

  while (Date.now() < deadline) {
    const joined = stderrChunks.join('');
    const match = joined.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)(\/devtools\/browser\/[^\r\n\s]+)/);
    if (match) {
      return { port: Number(match[1]), browserPath: match[2] };
    }
    if (fs.existsSync(activePortFile)) {
      const content = fs.readFileSync(activePortFile, 'utf8').trim().split(/\r?\n/);
      if (content.length >= 2 && /^\d+$/.test(content[0])) {
        return { port: Number(content[0]), browserPath: content[1].trim() };
      }
    }
    if (chromeProc.exitCode !== null) {
      throw new Error(`Chrome exited prematurely (${chromeProc.exitCode}): ${joined}`);
    }
    await new Promise((r) => setTimeout(r, 80));
  }
  throw new Error(`Timed out waiting for Chrome DevTools port. stderr: ${stderrChunks.join('')}`);
}

async function openWebSocket(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    const onOpen = () => {
      cleanup();
      resolve();
    };
    const onError = (err) => {
      cleanup();
      reject(new Error(`WebSocket error connecting to ${wsUrl}: ${err?.message || 'unknown'}`));
    };
    function cleanup() {
      ws.removeEventListener('open', onOpen);
      ws.removeEventListener('error', onError);
    }
    ws.addEventListener('open', onOpen);
    ws.addEventListener('error', onError);
  });
  return ws;
}

export async function launchBrowserSession({ viewport = { width: 1440, height: 900 } } = {}) {
  const chromePath = findChromeBinary();
  const userDataDir = path.join(os.tmpdir(), `paula-e2e-chrome-${crypto.randomUUID()}`);
  fs.mkdirSync(userDataDir, { recursive: true });

  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-background-networking',
    '--disable-dev-shm-usage',
    'about:blank',
  ];

  const chromeProc = spawn(chromePath, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  });

  const stderrChunks = [];
  chromeProc.stderr.on('data', (chunk) => {
    stderrChunks.push(chunk.toString());
  });

  let ws = null;

  try {
    const { port } = await waitForDevToolsPort(chromeProc, userDataDir, stderrChunks);
    const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
    if (!listRes.ok) {
      throw new Error(`Failed to fetch /json/list: HTTP ${listRes.status}`);
    }
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    if (!pageTarget) {
      throw new Error(`No page target found in /json/list: ${JSON.stringify(targets)}`);
    }

    ws = await openWebSocket(pageTarget.webSocketDebuggerUrl);

    let nextId = 1;
    const pending = new Map();
    const eventListeners = new Map();
    const requestUrls = new Map();

    const telemetry = {
      consoleErrors: [],
      exceptions: [],
      logErrors: [],
      networkFailures: [],
      httpErrors: [],
    };

    function emitEvent(method, params) {
      const listeners = eventListeners.get(method);
      if (listeners) {
        for (const fn of [...listeners]) {
          fn(params);
        }
      }
    }

    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id !== undefined) {
        const entry = pending.get(msg.id);
        if (entry) {
          pending.delete(msg.id);
          if (msg.error) {
            entry.reject(new Error(`CDP ${entry.method} error (${msg.error.code}): ${msg.error.message}`));
          } else {
            entry.resolve(msg.result);
          }
        }
        return;
      }

      if (msg.method) {
        handleTelemetryEvent(msg.method, msg.params);
        emitEvent(msg.method, msg.params);
      }
    });

    function handleTelemetryEvent(method, params) {
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
        const text = (params.args || [])
          .map((a) => a.value ?? a.description ?? a.type)
          .join(' ');
        const topFrame = params.stackTrace?.callFrames?.[0];
        telemetry.consoleErrors.push({
          text,
          url: topFrame?.url || null,
          lineNumber: topFrame?.lineNumber ?? null,
        });
      } else if (method === 'Runtime.exceptionThrown') {
        const details = params.exceptionDetails || {};
        telemetry.exceptions.push({
          text: details.text || 'Uncaught exception',
          description: details.exception?.description || details.text || '',
          url: details.url || null,
          lineNumber: details.lineNumber ?? null,
        });
      } else if (method === 'Log.entryAdded' && params.entry?.level === 'error') {
        telemetry.logErrors.push({
          source: params.entry.source,
          level: params.entry.level,
          text: params.entry.text,
          url: params.entry.url || null,
        });
      } else if (method === 'Network.requestWillBeSent') {
        if (params.requestId && params.request?.url) {
          requestUrls.set(params.requestId, params.request.url);
        }
      } else if (method === 'Network.loadingFailed') {
        if (params.canceled) {
          return;
        }
        telemetry.networkFailures.push({
          requestId: params.requestId,
          url: requestUrls.get(params.requestId) || null,
          errorText: params.errorText || 'loadingFailed',
          type: params.type || null,
        });
      } else if (method === 'Network.responseReceived') {
        const status = params.response?.status;
        if (typeof status === 'number' && status >= 400) {
          telemetry.httpErrors.push({
            url: params.response.url,
            status,
            statusText: params.response.statusText || '',
            type: params.type || null,
          });
        }
      }
    }

    function send(method, params = {}, timeoutMs = 15000) {
      const id = nextId;
      nextId += 1;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`CDP timeout waiting for ${method}`));
        }, timeoutMs);
        pending.set(id, {
          method,
          resolve: (res) => {
            clearTimeout(timer);
            resolve(res);
          },
          reject: (err) => {
            clearTimeout(timer);
            reject(err);
          },
        });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    function onceEvent(method, timeoutMs = 15000) {
      return new Promise((resolve, reject) => {
        let listeners = eventListeners.get(method);
        if (!listeners) {
          listeners = new Set();
          eventListeners.set(method, listeners);
        }
        const timer = setTimeout(() => {
          listeners.delete(handler);
          reject(new Error(`Timed out waiting for CDP event ${method}`));
        }, timeoutMs);
        function handler(params) {
          clearTimeout(timer);
          listeners.delete(handler);
          resolve(params);
        }
        listeners.add(handler);
      });
    }

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Network.enable');
    await send('DOM.enable');
    await send('Accessibility.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.width < 768,
    });

    async function evaluate(expression, { awaitPromise = true } = {}) {
      const res = await send('Runtime.evaluate', {
        expression,
        awaitPromise,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text;
        throw new Error(`Page evaluation failed: ${desc}`);
      }
      return res.result?.value;
    }

    async function callFunction(fn, ...args) {
      const serializedArgs = args.map((a) => JSON.stringify(a)).join(', ');
      return evaluate(`(${fn.toString()})(${serializedArgs})`);
    }

    async function navigate(url, timeoutMs = 15000) {
      const loaded = onceEvent('Page.loadEventFired', timeoutMs);
      await send('Page.navigate', { url });
      await loaded;
      await new Promise((r) => setTimeout(r, 180));
    }

    async function setViewport(width, height) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 768,
      });
      await new Promise((r) => setTimeout(r, 120));
    }

    async function setReducedMotion(enabled) {
      await send('Emulation.setEmulatedMedia', {
        features: [
          {
            name: 'prefers-reduced-motion',
            value: enabled ? 'reduce' : 'no-preference',
          },
        ],
      });
      await new Promise((r) => setTimeout(r, 80));
    }

    async function dispatchKey(keyName, { shiftKey = false } = {}) {
      const def = KEY_DEFS[keyName] || {
        key: keyName,
        code: keyName,
        windowsVirtualKeyCode: 0,
      };
      const modifiers = shiftKey ? 8 : 0;
      await send('Input.dispatchKeyEvent', {
        type: def.text ? 'keyDown' : 'rawKeyDown',
        key: def.key,
        code: def.code,
        windowsVirtualKeyCode: def.windowsVirtualKeyCode,
        nativeVirtualKeyCode: def.windowsVirtualKeyCode,
        modifiers,
        ...(def.text ? { text: def.text, unmodifiedText: def.text } : {}),
      });
      await send('Input.dispatchKeyEvent', {
        type: 'keyUp',
        key: def.key,
        code: def.code,
        windowsVirtualKeyCode: def.windowsVirtualKeyCode,
        nativeVirtualKeyCode: def.windowsVirtualKeyCode,
        modifiers,
      });
      await new Promise((r) => setTimeout(r, 90));
    }

    async function clickPoint(x, y) {
      await send('Input.dispatchMouseEvent', {
        type: 'mouseMoved',
        x,
        y,
      });
      await send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x,
        y,
        button: 'left',
        clickCount: 1,
      });
      await send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x,
        y,
        button: 'left',
        clickCount: 1,
      });
      await new Promise((r) => setTimeout(r, 120));
    }

    async function clickSelector(selector) {
      const rect = await callFunction((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        const r = el.getBoundingClientRect();
        return {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          width: r.width,
          height: r.height,
        };
      }, selector);

      if (!rect || rect.width <= 0 || rect.height <= 0) {
        throw new Error(`Cannot click selector ${selector}: element missing or zero-sized (${JSON.stringify(rect)})`);
      }
      await clickPoint(rect.x, rect.y);
    }

    async function scrollFullPage({ stepPx = 450, waitMs = 90 } = {}) {
      const totalHeight = await callFunction(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= totalHeight; y += stepPx) {
        await callFunction((posY) => window.scrollTo({ top: posY, behavior: 'instant' }), y);
        await new Promise((r) => setTimeout(r, waitMs));
      }
      await callFunction(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await new Promise((r) => setTimeout(r, 180));

      // Wait for all images triggered by lazy loading to settle
      await callFunction(async () => {
        const imgs = Array.from(document.images);
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
              const timer = setTimeout(resolve, 4000);
              const done = () => {
                clearTimeout(timer);
                resolve();
              };
              img.addEventListener('load', done, { once: true });
              img.addEventListener('error', done, { once: true });
            });
          })
        );
      });
    }

    async function waitFor(predicateFn, { timeoutMs = 5000, intervalMs = 80, message = 'waitFor timed out' } = {}, ...args) {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        const val = await callFunction(predicateFn, ...args);
        if (val) return val;
        await new Promise((r) => setTimeout(r, intervalMs));
      }
      throw new Error(message);
    }

    async function getAXTree({ depth = 4 } = {}) {
      return send('Accessibility.getFullAXTree', { depth });
    }

    function clearTelemetry() {
      telemetry.consoleErrors.length = 0;
      telemetry.exceptions.length = 0;
      telemetry.logErrors.length = 0;
      telemetry.networkFailures.length = 0;
      telemetry.httpErrors.length = 0;
    }

    function getTelemetry() {
      return {
        consoleErrors: [...telemetry.consoleErrors],
        exceptions: [...telemetry.exceptions],
        logErrors: [...telemetry.logErrors],
        networkFailures: [...telemetry.networkFailures],
        httpErrors: [...telemetry.httpErrors],
      };
    }

    async function close() {
      try {
        await send('Browser.close', {}, 2000);
      } catch {
        // Fallback to process kill below
      }
      try {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      } catch {
        // ignore
      }
      if (chromeProc.exitCode === null) {
        chromeProc.kill('SIGKILL');
        await new Promise((resolve) => {
          const timer = setTimeout(resolve, 1500);
          chromeProc.once('exit', () => {
            clearTimeout(timer);
            resolve();
          });
        });
      }
      await new Promise((r) => setTimeout(r, 250));
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
    }

    return {
      send,
      evaluate,
      callFunction,
      navigate,
      setViewport,
      setReducedMotion,
      dispatchKey,
      clickPoint,
      clickSelector,
      scrollFullPage,
      waitFor,
      getAXTree,
      clearTelemetry,
      getTelemetry,
      close,
    };
  } catch (err) {
    try {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    } catch {
      // ignore
    }
    if (chromeProc.exitCode === null) {
      chromeProc.kill('SIGKILL');
    }
    await new Promise((r) => setTimeout(r, 200));
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 120 });
    throw err;
  }
}
