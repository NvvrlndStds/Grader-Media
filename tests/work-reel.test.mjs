import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../assets/css/styles.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../assets/js/main.js', import.meta.url), 'utf8');

const videos = [
  ['kZGX6I0_P_8', 'Bloom End of Year Celebration 2025', 'Event highlight'],
  ['Kkm-8Qo09ts', 'KIDDO Alyangula', 'Case study'],
  ['AwfAFRQaQAs', 'Bloom Wellard', 'Centre promo'],
  ['bkwQomsvtP8', 'Bloom Dawesville Open Day', 'Event highlight'],
  ['i_gZW318OqE', 'AWB Client Sundowner', 'Event highlight'],
  ['l_YEYA2XmVw', 'Crumuffin', 'Website video'],
  ['QF_BXrpLnRo', 'AWB Product Expo', 'Event highlight'],
  ['JmKjJGUviDU', 'KIDDO Conference 2026', 'Conference'],
  ['hdB-ziZscIU', 'Premier People Training Award', 'Training award'],
  ['gEcIoS02pAQ', 'PlayPro × Little Creatures', 'Brand film'],
  ['WsoJNZzvSqo', 'Bloom Beechboro', 'Centre promo'],
  ['kdBJt2nTGe8', 'NJ Construction Hector Office', 'Project film'],
  ['4-d--kxHDNg', 'PlayPro × Hartley Park', 'Brand film'],
];
const shorts = [
  ['I9wXO8VznQk', 'Mayne September Highlights'],
  ['jrMh7YKOkGE', 'AWB Subbie Sundowner'],
  ['lo0dyYgDdS0', 'WCA Ryan'],
];

function sliceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.ok(start !== -1 && end !== -1, startMarker);
  return source.slice(start, end);
}

const reel = sliceBetween(html, 'id="work-reel"', 'id="work-shorts"');
const shortBlock = sliceBetween(html, 'id="work-shorts"', '<div class="work-grid">');
const gridStart = html.indexOf('      <div class="work-grid">');
const gridEnd = html.indexOf('      </div>\n    </div>\n  </section>', gridStart);
const grid = html.slice(gridStart, gridEnd + '      </div>'.length);

test('approved landscape videos lead Recent projects, in order', () => {
  let cursor = -1;
  for (const [id, title, category] of videos) {
    const at = reel.indexOf(id, cursor + 1);
    assert.ok(at > cursor, id);
    const window = reel.slice(at, at + 500);
    assert.ok(window.includes(title), title);
    assert.ok(window.includes(category), category);
    cursor = at;
  }
  for (const [id] of shorts) assert.equal(reel.includes(id), false, id);
  assert.equal(html.includes('kWy4ITVA1yk'), false);
  assert.equal(html.includes('Bd3XuVUc1xc'), false);
  assert.equal(html.includes('XSqZo0-31tA'), false);
});

test('shorts sit between the landscape reel and the project cards', () => {
  let cursor = -1;
  for (const [id, title] of shorts) {
    const at = shortBlock.indexOf(id);
    assert.ok(at > cursor, id);
    assert.ok(shortBlock.includes(title), title);
    cursor = at;
  }
  assert.match(css, /aspect-ratio:\s*9\s*\/\s*16/);
  assert.match(js, /stopWorkVideos/);
  assert.equal(shortBlock.includes('Toyota'), false);
  assert.equal(shortBlock.includes('The Grid'), false);
  assert.equal(/wedding/i.test(shortBlock), false);
});

test('the reel does not embed videos up front', () => {
  assert.equal(html.includes('<iframe'), false);
  assert.equal(html.includes('youtube-nocookie.com/embed'), false);
  assert.match(js, /youtube-nocookie\.com\/embed/);
  assert.match(js, /stopPlayback/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(css, /aspect-ratio:\s*16\s*\/\s*9/);
  assert.equal(/\.work-reel[^{]*\{[^}]*max-height/s.test(css), false);
  assert.equal((html.match(/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]{11}\/maxresdefault\.jpg/g) || []).length, 16);
  assert.equal((html.match(/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]{11}\/hqdefault\.jpg/g) || []).length, 16);
  assert.equal(html.includes('assets/img/work/reel/'), false);
});

test('existing recent-project cards stay byte-for-byte', () => {
  const hash = createHash('sha256').update(grid).digest('hex');
  assert.equal(hash, 'fd900c763b7b5af1758bd8aa606e6ba648b0f60668fd4e19066977a1e1436f0b');
  assert.match(html, /id="work"/);
  assert.match(html, /href="#work"/);
});

test('new copy does not add excluded names', () => {
  assert.equal(/toyota/i.test(html + css + js), false);
  assert.equal(reel.includes('The Grid'), false);
  assert.equal(/wedding/i.test(reel), false);
  assert.match(grid, /The Grid/);
});
