// Local, network-free smoke checks for Korun's browser UI.
// Run with jsdom installed: node tests/test_ui.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const webDir = path.join(__dirname, '..', 'korun', 'web');
const read = (name) => fs.readFileSync(path.join(webDir, name), 'utf8');
const html = read('index.html');
const scripts = [...html.matchAll(/<script src="\.\/([^"]+)" defer><\/script>/g)].map((match) => match[1]);
assert.deepEqual(scripts, ['directory.js', 'app.js']);
const tick = () => new Promise((resolve) => setImmediate(resolve));
const target = 'https://example.test.login.example/account';
const official = {
  url: 'https://example.test/',
  title: '<img src=x onerror=alert(1)> plain title',
  snippet: 'Fixture summary',
  sources: ['Brave', 'Bing'],
  analysis: { status: 'official', hostname: 'example.test', domain: 'example.test', reason: 'catalog_exact_host', organization: 'Example', source: 'https://example.test/source' },
};
const suspicious = {
  url: target,
  title: 'Suspicious fixture',
  analysis: { status: 'suspicious', hostname: 'example.test.login.example', domain: 'login.example', reason: 'brand_in_subdomain' },
};
const response = (data, status = 200) => ({ ok: status < 400, status, json: async () => structuredClone(data) });

function makeDom({ url = 'http://korun.test/', compact = false } = {}) {
  const requests = [];
  const stub = {
    reply(url, body) {
      if (url === '/api/search') return response({ page: body.page, results: body.page === 1 ? [official, suspicious] : [official], has_more: body.page === 1 });
      if (url === '/api/analyze') return response(suspicious.analysis);
      throw new Error(`Unexpected request: ${url}`);
    },
  };
  const dom = new JSDOM(html, {
    url, runScripts: 'outside-only', pretendToBeVisual: true,
    beforeParse(window) {
      window.matchMedia = () => ({ matches: compact, addEventListener() {} });
      window.scrollTo = () => {};
      window.fetch = async (url, options) => {
        const body = JSON.parse(options.body);
        const { method, signal } = options;
        requests.push({ url, body, method, signal });
        return stub.reply(url, body, signal);
      };
      window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new window.Event('close')); };
    },
  });
  const w = dom.window;
  for (const script of scripts) w.eval(read(script));
  return { w, requests, stub };
}
const get = (w, selector) => {
  const el = w.document.querySelector(selector);
  assert.ok(el, `Missing ${selector}`);
  return el;
};
const click = async (w, selector) => {
  get(w, selector).click();
  await tick();
};
const text = (w, selector) => get(w, selector).textContent;
const pressed = (w, selector) => get(w, selector).getAttribute('aria-pressed');
const submit = async (w, query) => {
  get(w, '#search-input').value = query;
  get(w, '#search-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  await tick();
};
const assertNoQueryPersistence = (w) => {
  assert.equal(w.location.search, '');
  assert.equal(w.localStorage.length, 0);
  assert.equal(w.sessionStorage.length, 0);
};
async function checkDemo(w) {
  await click(w, '#about-button');
  assert.equal(get(w, '#about-dialog').open, true);
  await click(w, '#demo-button');
  assert.equal(get(w, '#about-dialog').open, false);
  assert.equal(get(w, '#demo-note').hidden, false);
  assert.equal(get(w, '#result-list').children.length, 3);
  assert.equal(w.document.querySelectorAll('#result-list a, #result-list button').length, 0);
  assert.equal(w.document.querySelectorAll('#result-list details summary').length, 3);
  await click(w, '#home-button');
  assert.equal(get(w, '#results').hidden, true);
}

(async () => {
  const { w, requests, stub } = makeDom();
  assert.equal(w.document.documentElement.lang, 'tr');
  assert.equal(pressed(w, '#source-web'), 'true');
  assert.equal(get(w, '#safe-search').checked, true);
  const compact = makeDom({ compact: true }).w;
  assert.equal(get(compact, '#search-input').placeholder, 'Ara veya adres yapıştır');
  await click(compact, '#language-button');
  await click(compact, '[data-language="en"]');
  assert.equal(compact.document.documentElement.lang, 'en');
  assert.equal(get(compact, '#search-input').placeholder, 'Search or paste a link');
  compact.close();
  await checkDemo(w);
  assert.equal(requests.length, 0);

  const query = 'private probe qx-718';
  await submit(w, query);
  assert.deepEqual(requests.at(-1).body, { query, language: 'tr', page: 1, safe_search: true });
  assert.equal(requests.at(-1).url, '/api/search');
  assert.equal(requests.at(-1).method, 'POST');
  assert.equal(get(w, '#safe-search-control').hidden, false);
  assert.ok(text(w, '#result-list').includes('<img'));
  assert.ok(text(w, '#result-list').includes('Brave'));
  assert.equal(w.document.querySelector('#result-list img'), null);
  assert.equal(get(w, '#previous-page').disabled, true);
  assert.equal(get(w, '#next-page').disabled, false);
  assert.equal(get(w, '#demo-note').hidden, true);
  assertNoQueryPersistence(w);

  assert.equal(w.document.querySelector(`#result-list a[href="${target}"]`), null);
  await click(w, '.result-warning-link');
  assert.equal(get(w, '#warning-dialog').open, true);
  assert.equal(text(w, '#warning-host'), suspicious.analysis.hostname);
  assert.match(text(w, '#warning-risk'), /taklit.*login\.example/s);
  assert.equal(get(w, '#warning-continue').href, target);
  await click(w, '#warning-cancel');
  assert.equal(get(w, '#warning-dialog').open, false);
  assert.equal(get(w, '#warning-continue').hasAttribute('href'), false);

  await click(w, '#next-page');
  assert.equal(text(w, '#page-indicator'), 'Sayfa 2');
  assert.equal(requests.at(-1).body.page, 2);
  assert.equal(get(w, '#next-page').disabled, true);
  await click(w, '#previous-page');
  assert.equal(requests.at(-1).body.page, 1);
  await click(w, '#next-page');
  await click(w, '#safe-search');
  assert.deepEqual(requests.at(-1).body, { query, language: 'tr', page: 1, safe_search: false });
  await click(w, '#next-page');
  await submit(w, 'different query');
  assert.equal(requests.at(-1).body.page, 1);
  await click(w, '#language-button');
  await click(w, '[data-language="en"]');
  assert.equal(requests.at(-1).body.language, 'en');
  assert.equal(text(w, '#results-title'), 'Web results');

  await submit(w, target);
  assert.equal(requests.at(-1).url, '/api/analyze');
  assert.deepEqual(requests.at(-1).body, { url: target });
  await submit(w, 'www.example.test/welcome?q=private');
  assert.equal(requests.at(-1).url, '/api/analyze');
  assert.deepEqual(requests.at(-1).body, { url: 'https://www.example.test/welcome?q=private' });
  assert.ok(requests.filter((request) => request.url === '/api/search').every((request) => !request.body.query.includes('example.test')));
  assert.equal(text(w, '#results-title'), 'Link check');

  const reply = stub.reply;
  stub.reply = () => response({ detail: 'search_unavailable' }, 502);
  await submit(w, 'PTT');
  assert.match(text(w, '#result-state'), /provider couldn’t be reached/);
  assert.equal(get(w, '#demo-note').hidden, true);
  stub.reply = reply;
  await click(w, '.state-actions .action-button');
  assert.equal(requests.at(-1).body.query, 'PTT');
  assert.equal(get(w, '#result-state').textContent, '');
  stub.reply = () => response({ detail: 'search_unavailable' }, 502);
  await submit(w, 'PTT');
  const beforeFallback = requests.length;
  await click(w, '#directory-fallback');
  assert.equal(requests.length, beforeFallback);
  assert.equal(pressed(w, '#source-directory'), 'true');
  assert.equal(text(w, '#results-title'), 'Organization results');
  assert.match(get(w, '#result-list h2 a').href, /www\.ptt\.gov\.tr/);
  assertNoQueryPersistence(w);
  stub.reply = reply;

  await click(w, '#home-button');
  await click(w, '#source-web');
  let resolve;
  stub.reply = () => new Promise((done) => { resolve = done; });
  await submit(w, 'PTT');
  const pending = requests.at(-1);
  assert.equal(get(w, '#results').getAttribute('aria-busy'), 'true');
  await click(w, '#source-directory');
  assert.equal(pending.signal.aborted, true);
  resolve(response({ page: 1, results: [suspicious], has_more: false }));
  await tick();
  assert.equal(text(w, '#results-title'), 'Organization results');
  assert.equal(w.document.querySelector('.result-warning-link'), null);
  w.close();

  const local = makeDom({ url: 'file:///fixtures/korun.html' });
  const lw = local.w;
  assert.equal(pressed(lw, '#source-directory'), 'true');
  await submit(lw, 'e-Devlet giriş');
  assert.equal(text(lw, '#results-title'), 'Kurum sonuçları');
  assert.equal(get(lw, '#result-list h2 a').href, 'https://giris.turkiye.gov.tr/Giris/gir');
  await submit(lw, 'unrelated query qzx');
  assert.match(text(lw, '#result-state'), /Sonuç bulunamadı/);
  await click(lw, '#source-web');
  assert.equal(get(lw, '#open-web').href, 'http://127.0.0.1:8000/');
  assert.match(text(lw, '#result-state'), /Web araması sunucuda çalışır/);
  await submit(lw, target);
  assert.match(text(lw, '#result-state'), /bağlantıyı kontrol etmek/);
  assert.equal(get(lw, '#open-web').href, 'http://127.0.0.1:8000/');
  await checkDemo(lw);
  assert.equal(local.requests.length, 0);
  lw.close();
  process.stdout.write('Korun DOM smoke checks passed.\n');
})().catch((error) => { console.error(error.stack || error); process.exitCode = 1; });
