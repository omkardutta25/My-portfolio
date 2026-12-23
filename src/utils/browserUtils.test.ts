import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBrowserHistory,
  formatShortHost,
  getCurrentUrl,
  goBrowserBack,
  goBrowserForward,
  hostLikelyBlocksEmbed,
  isLikelyUrl,
  pushBrowserHistory,
  resolveBrowserInput,
  sanitizeHttpUrl,
} from './browserUtils';

test('sanitizeHttpUrl allows http/https and rejects dangerous schemes', () => {
  assert.equal(sanitizeHttpUrl('https://desimuchads.in'), 'https://desimuchads.in/');
  assert.equal(sanitizeHttpUrl('http://example.com/test'), 'http://example.com/test');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeHttpUrl('file:///etc/passwd'), null);
  assert.equal(sanitizeHttpUrl(''), null);
});

test('isLikelyUrl distinguishes domains and search queries', () => {
  assert.equal(isLikelyUrl('desimuchads.in'), true);
  assert.equal(isLikelyUrl('https://desimuchads.in/services'), true);
  assert.equal(isLikelyUrl('unit economics calculator'), false);
  assert.equal(isLikelyUrl('javascript:void(0)'), false);
});

test('resolveBrowserInput prepends https for bare domains and converts text to search', () => {
  const domain = resolveBrowserInput('desimuchads.in');
  assert.equal(domain.isSearch, false);
  assert.equal(domain.url, 'https://desimuchads.in/');

  const search = resolveBrowserInput('contribution margin');
  assert.equal(search.isSearch, true);
  assert.equal(search.query, 'contribution margin');
  assert.ok(search.url.includes('wikipedia.org'));
  assert.ok(search.externalSearchUrl?.includes('google.com/search'));

  const blocked = resolveBrowserInput('javascript:alert(1)');
  assert.equal(blocked.url, 'https://desimuchads.in');
});

test('hostLikelyBlocksEmbed detects known X-Frame-Options blockers', () => {
  assert.equal(hostLikelyBlocksEmbed('https://www.linkedin.com/in/reodomkar'), true);
  assert.equal(hostLikelyBlocksEmbed('https://instagram.com/reodomkar'), true);
  assert.equal(hostLikelyBlocksEmbed('https://www.google.com/search?q=test'), true);
  assert.equal(hostLikelyBlocksEmbed('https://en.m.wikipedia.org/wiki/Finance'), false);
});

test('history helpers handle push, back, forward, and branch truncation', () => {
  let h = createBrowserHistory('https://desimuchads.in');
  h = pushBrowserHistory(h, 'https://desimuchads.in/services');
  h = pushBrowserHistory(h, 'https://en.m.wikipedia.org/wiki/Finance');
  assert.equal(getCurrentUrl(h), 'https://en.m.wikipedia.org/wiki/Finance');

  h = goBrowserBack(h);
  assert.equal(getCurrentUrl(h), 'https://desimuchads.in/services');

  h = pushBrowserHistory(h, 'https://desimuchads.in/about');
  assert.equal(h.entries.length, 3);
  assert.equal(goBrowserForward(h).index, h.index);
});

test('formatShortHost extracts clean tab title', () => {
  assert.equal(formatShortHost('https://www.desimuchads.in/services'), 'desimuchads.in');
  assert.equal(
    formatShortHost('https://en.m.wikipedia.org/w/index.php?search=EBITDA'),
    'EBITDA'
  );
});
