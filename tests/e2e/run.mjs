import path from 'node:path';
import process from 'node:process';
import {
  buildSummary,
  createTestRegistry,
  generateJsonReport,
  generateMarkdownReport,
  runTestList,
  writeReportFile,
} from './lib/assertions.mjs';
import { launchBrowserSession } from './lib/cdp.mjs';
import { startVitePreview } from './lib/preview.mjs';
import { registerTier1Tests } from './specs/tier1-feature-coverage.mjs';
import { registerTier2Tests } from './specs/tier2-boundary-cases.mjs';
import { registerTier3Tests } from './specs/tier3-cross-feature.mjs';
import { registerTier4Tests } from './specs/tier4-visitor-scenarios.mjs';

function parseArgs(argv) {
  const opts = { tier: null, jsonOut: null, mdOut: null, url: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--tier' && argv[i + 1]) {
      opts.tier = Number(argv[i + 1]);
      i += 1;
    } else if (arg === '--json' && argv[i + 1]) {
      opts.jsonOut = argv[i + 1];
      i += 1;
    } else if (arg === '--md' && argv[i + 1]) {
      opts.mdOut = argv[i + 1];
      i += 1;
    } else if (arg === '--url' && argv[i + 1]) {
      opts.url = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();
  const { tests, test } = createTestRegistry();

  registerTier1Tests(test);
  registerTier2Tests(test);
  registerTier3Tests(test);
  registerTier4Tests(test);

  const selected = opts.tier ? tests.filter((t) => t.tier === opts.tier) : tests;
  let server = null;
  let cdp = null;

  try {
    let targetUrl = opts.url;
    if (!targetUrl) {
      server = await startVitePreview({ rootDir });
      targetUrl = server.url;
    }

    cdp = await launchBrowserSession({ viewport: { width: 1440, height: 900 } });
    const ctx = { cdp, targetUrl, state: {} };

    console.log(`Running ${selected.length} E2E tests against ${targetUrl}...`);
    const { results, totalDurationMs } = await runTestList(selected, ctx, {
      onResult(record) {
        const tag = record.status === 'passed' ? 'PASS' : 'FAIL';
        console.log(`  [${tag}] ${record.id} (${record.durationMs}ms) ${record.title}`);
        if (record.error) {
          console.log(`         -> ${record.error.message}`);
        }
      },
    });

    const summary = buildSummary(results, totalDurationMs);
    const telemetry = cdp.getTelemetry();
    const meta = {
      timestamp: new Date().toISOString(),
      mode: opts.url ? 'external-url' : 'vite-preview',
      targetUrl,
      tierFilter: opts.tier ? `tier-${opts.tier}` : 'all',
    };

    if (opts.jsonOut) {
      writeReportFile(path.resolve(opts.jsonOut), generateJsonReport({ results, summary, meta, telemetry }));
    }
    if (opts.mdOut) {
      writeReportFile(path.resolve(opts.mdOut), generateMarkdownReport({ results, summary, meta, telemetry }));
    }

    console.log(
      `\nE2E Summary: ${summary.passed}/${summary.total} passed, ${summary.failed} failed (${summary.durationMs}ms)`
    );
    if (summary.failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (cdp) await cdp.close();
    if (server) await server.stop();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
