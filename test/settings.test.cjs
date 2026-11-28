const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Algo } = vm.runInNewContext(fs.readFileSync('src/settings.js', 'utf8') + '\n;globalThis', { URL });

test('normalizes domains and fully qualified URLs', () => {
  assert.equal(Algo.hostname('https://www.YouTube.com/watch?v=1'), 'youtube.com');
  assert.equal(Algo.hostname('example.org'), 'example.org');
  assert.throws(() => Algo.hostname('chrome://extensions'));
  assert.throws(() => Algo.hostname('https://user@youtube.com'));
  assert.throws(() => Algo.hostname('*.example.com'));
});
test('matches the exact host and subdomains only', () => {
  assert.equal(Algo.matches('m.youtube.com', ['youtube.com']), true);
  assert.equal(Algo.matches('notyoutube.com', ['youtube.com']), false);
  assert.equal(Algo.matches('youtube.com.example.org', ['youtube.com']), false);
});
test('bundles 108 distinct WebP assets', () => {
  const files = fs.readdirSync('src/stickers').filter(name => /^\d{3}\.webp$/.test(name));
  assert.equal(files.length, Algo.stickerCount);
  const contents = files.map(name => fs.readFileSync('src/stickers/' + name).toString('base64'));
  assert.equal(new Set(contents).size, Algo.stickerCount);
});
