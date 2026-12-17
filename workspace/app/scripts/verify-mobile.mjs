// Real headless Chromium against the production build. All Bridge responses
// below are explicitly TEST FIXTURES; no execution host or device is tested.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
const base = 'http://127.0.0.1:5299';
const chrome = process.env.CHROME_BIN || '/usr/bin/google-chrome';
const results = []; let browser; let server; let failure = null;
const check = (name, condition) => { results.push({ name, status: condition ? 'PASS' : 'FAIL' }); if (!condition) throw new Error(name); };
mkdirSync('mobile-check', { recursive: true });
const runtime = { timestamp: 1, health: 'HEALTHY', tasks: [], models: [], workers: [], approvals_pending: [], queue_depth: 0, active_model: '', progress_pct: 0, genesis: { attached: false } };
async function fixturePage(width, mobile = true) {
  const page = await browser.newPage(); const requests = []; const errors = [];
  await page.setViewport({ width, height: 844, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  page.on('pageerror', error => errors.push(error)); await page.setRequestInterception(true);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin === base) return void request.continue();
    requests.push({ method: request.method(), path: url.pathname });
    if (request.method() !== 'GET') return void request.abort();
    const fixtures = {
      '/v1/runtime': runtime, '/v1/models': { models: [] },
      '/v1/workspace/files': { ok: true, entries: [{ name: 'fixture.ts', dir: false }] },
      '/v1/workspace/file': { ok: true, content: 'const fixture = 1;' },
      '/v1/git': { ok: true, branch: 'fixture-only', head: 'a'.repeat(40) },
      '/v1/sessions': { sessions: [] },
    };
    return void request.respond({ status: fixtures[url.pathname] ? 200 : 404, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(fixtures[url.pathname] || { error: 'fixture route unavailable' }) });
  });
  await page.goto(`${base}/${mobile ? '?mobile=1' : ''}`, { waitUntil: 'networkidle0', timeout: 30000 });
  return { page, requests, errors };
}
try {
  if (!existsSync(chrome)) { failure = 'CHROMIUM_UNAVAILABLE'; throw new Error(failure); }
  server = spawn(process.execPath, ['./node_modules/vite/bin/vite.js', 'preview', '--port', '5299', '--host', '127.0.0.1', '--strictPort'], { stdio: 'ignore' });
  let ready = false;
  for (let n = 0; n < 40; n++) { try { if ((await fetch(base)).ok) { ready = true; break; } } catch {} await new Promise(resolve => setTimeout(resolve, 250)); }
  check('loopback production preview starts', ready);
  browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking'] });
  for (const width of [360, 390, 768, 1024]) {
    const { page, requests, errors } = await fixturePage(width);
    check(`${width}: mobile mode`, await page.$eval('[data-testid="shell-root"]', e => e.dataset.mobileView === 'true'));
    check(`${width}: no horizontal document overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    check(`${width}: six touch-sized labelled buttons`, await page.$$eval('.mobile-nav button', buttons => buttons.length === 6 && buttons.every(b => b.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().width >= 44 && b.getAttribute('aria-label'))));
    await page.type('[data-testid="explorer-root"]', 'fixture-project');
    await page.click('[data-testid="explorer-list"]');
    await page.waitForSelector('[data-testid="file-fixture.ts"]', { visible: true });
    await page.click('[data-testid="file-fixture.ts"]');
    await page.waitForFunction(() => document.querySelector('[data-testid="code-view"]')?.value === 'const fixture = 1;');
    check(`${width}: existing file API binding renders fixture content`, true);
    await page.click('[aria-label="Mobile Editor"]');
    check(`${width}: editor visible`, await page.$eval('[data-testid="code-view"]', e => e.getBoundingClientRect().height > 0 && getComputedStyle(e).fontSize === '16px'));
    await page.focus('[data-testid="code-view"]'); await page.setViewport({ width, height: 480, isMobile: true, hasTouch: true });
    check(`${width}: short-viewport navigation reachable`, await page.$eval('.mobile-nav', e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; }));
    await page.setViewport({ width, height: 844, isMobile: true, hasTouch: true });
    await page.click('[aria-label="Mobile Console"]');
    check(`${width}: execution disabled`, await page.$eval('[data-testid="terminal-send"]', e => e.disabled));
    await page.click('[aria-label="Mobile Versioning"]');
    await page.click('[aria-label="Mobile Git status"] button');
    await page.waitForFunction(() => document.querySelector('[data-testid="mobile-git-status"]')?.textContent.includes('fixture-only'));
    check(`${width}: existing Git API binding shows fixture branch`, true);
    await page.click('[aria-label="Mobile Sessions"]');
    await page.waitForSelector('[data-testid="inspector-runtime"]', { visible: true });
    check(`${width}: reused session inspector visible`, true);
    await page.click('[aria-label="Mobile Study"]');
    check(`${width}: evidence dossier is visible`, await page.$eval('[aria-label="Feature evidence dossier"]', e => e.getBoundingClientRect().height > 0));
    if (width === 390) await page.screenshot({ path: 'mobile-check/390-study.png' });
    check(`${width}: no mobile host mutation attempted`, requests.every(r => r.method === 'GET'));
    check(`${width}: no fatal browser errors`, errors.length === 0);
    await page.close();
  }
  const desktop = await fixturePage(1440, false);
  check('1440: desktop mode preserved', await desktop.page.$eval('[data-testid="shell-root"]', e => e.dataset.mobileView === 'false'));
  await desktop.page.click('[data-testid="mode-chat-btn"]');
  check('1440: existing Chat mode works', await desktop.page.$eval('[data-testid="workspace-title"]', e => e.textContent.includes('Chat mode')));
  await desktop.page.click('[data-testid="mode-code-btn"]');
  check('1440: existing Code mode works', await desktop.page.$eval('[data-testid="workspace-title"]', e => e.textContent.includes('Code mode')));
  check('1440: mobile toolbar hidden', await desktop.page.$eval('.mobile-foundation', e => getComputedStyle(e).display === 'none'));
  check('1440: no fatal browser errors', desktop.errors.length === 0); await desktop.page.close();
} catch (error) { failure ||= 'BROWSER_CHECK_FAILED'; console.error(error); process.exitCode = 1; }
finally {
  const browserVersion = browser ? await browser.version().catch(() => 'unknown') : 'unavailable';
  await browser?.close().catch(() => {}); server?.kill();
  const summary = { kind: 'mobile-browser', classification: failure === 'CHROMIUM_UNAVAILABLE' ? 'BLOCKED' : failure ? 'FAIL' : 'PASS', node: process.version, browser: browserVersion, commit: process.env.GITHUB_SHA || 'not-github', fixture: 'simulated Bridge; all non-preview requests intercepted', device_tests: 'NOT RUN', failure, counts: { PASS: results.filter(r => r.status === 'PASS').length, FAIL: results.filter(r => r.status === 'FAIL').length }, checks: results };
  writeFileSync('mobile-check/browser-summary.json', JSON.stringify(summary, null, 2)); console.log(`::notice title=Mobile M1 evidence::${JSON.stringify(summary)}`);
}
