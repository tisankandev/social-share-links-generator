const test = require('node:test');
const assert = require('node:assert/strict');
const SocialShare = require('../src');

const share = new SocialShare();
const URL = 'https://example.com/post?id=1&ref=a';

// Regression: main pointed at a file that did not exist, and the file it should
// have pointed at was a demo script with no exports, so require() failed.
test('the package entry point exports the class', () => {
  assert.equal(typeof SocialShare, 'function');
  assert.equal(typeof new SocialShare().generateAll, 'function');
  assert.equal(SocialShare.SocialShare, SocialShare);
});

test('url and text are percent encoded', () => {
  const link = share.generateXLink('hello world & more', URL);
  assert.ok(link.includes(encodeURIComponent(URL)));
  assert.ok(link.includes('hello%20world%20%26%20more'));
  assert.ok(!link.includes('example.com/post?id=1&ref=a'));
});

test('empty and missing values are dropped rather than sent blank', () => {
  const link = share.generateXLink('', URL);
  assert.ok(!link.includes('text='));
  assert.ok(link.includes('url='));
});

test('hashtags accept an array or a string', () => {
  assert.ok(
    share.generateXLink('hi', URL, { hashtags: ['dart', 'flutter'] })
      .includes('hashtags=dart%2Cflutter'),
  );
  assert.ok(
    share.generateXLink('hi', URL, { hashtags: 'dart' }).includes('hashtags=dart'),
  );
});

test('a missing url is rejected instead of producing a broken link', () => {
  assert.throws(() => share.generateFacebookLink(), TypeError);
  assert.throws(() => share.generateXLink('hi', ''), TypeError);
  assert.throws(() => share.generateRedditLink('t', null), TypeError);
});

test('whatsapp puts the text and url in one message', () => {
  const link = share.generateWhatsAppLink('Read this', URL);
  assert.ok(link.includes(encodeURIComponent('Read this ' + URL)));
});

test('linkedin uses the current share-offsite endpoint', () => {
  const link = share.generateLinkedInLink(URL);
  assert.ok(link.startsWith('https://www.linkedin.com/sharing/share-offsite/'));
});

test('email builds a mailto with subject and body', () => {
  const link = share.generateEmailLink('Subject', URL, { body: 'Have a look' });
  assert.ok(link.startsWith('mailto:?'));
  assert.ok(link.includes('subject=Subject'));
  assert.ok(link.includes(encodeURIComponent('Have a look')));
});

test('generateAll returns a link for every platform', () => {
  const links = share.generateAll({ url: URL, title: 'Title', text: 'Text' });
  assert.deepEqual(Object.keys(links).sort(), SocialShare.platforms.sort());
  for (const [name, link] of Object.entries(links)) {
    assert.ok(typeof link === 'string' && link.length > 0, name);
    assert.ok(link.startsWith('http') || link.startsWith('mailto:'), name);
  }
});

test('generateAll rejects a missing url', () => {
  assert.throws(() => share.generateAll({}), TypeError);
});

// The package depended on querystring, a deprecated Node builtin shimmed by an
// npm package. encodeURIComponent is built in and needs no dependency.
test('the package has no runtime dependencies', () => {
  const pkg = require('../package.json');
  assert.deepEqual(pkg.dependencies ?? {}, {});
});
