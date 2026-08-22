<div align="center">

# social-share-links-generator

**Share links for ten platforms. No dependencies, no tracking, no widgets.**

[![npm](https://img.shields.io/npm/v/social-share-links-generator?style=flat-square&color=cb3837&logo=npm&logoColor=white)](https://www.npmjs.com/package/social-share-links-generator)
[![license](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](package.json)

</div>

---

## Why

Every share button ends up as the same hand-rolled string concatenation, and it
breaks the first time a URL contains an `&`. Official share widgets solve it by
loading a tracking script onto your page.

This builds the URLs. Nothing loads, nothing tracks, nothing is sent anywhere.

```bash
npm install social-share-links-generator
```

## Use it

```js
const SocialShare = require('social-share-links-generator');

const share = new SocialShare();

share.generateXLink('Worth a read', 'https://example.com/post?id=1');
// https://x.com/intent/tweet?text=Worth%20a%20read&url=https%3A%2F%2Fexample.com%2Fpost%3Fid%3D1
```

Note the `?id=1` survived. That is the bug most hand-rolled versions have.

### Every platform at once

```js
const links = share.generateAll({
  url: 'https://example.com/post',
  title: 'My post',
  text: 'Worth a read',
  hashtags: ['nodejs', 'javascript'],
  via: 'JTisankan',
});

// { x, twitter, facebook, linkedin, whatsapp,
//   telegram, reddit, pinterest, tumblr, email }
```

Building a share row:

```js
SocialShare.platforms.forEach((name) => {
  console.log(name, links[name]);
});
```

### One at a time

```js
share.generateXLink(text, url, { hashtags: ['nodejs'], via: 'JTisankan' });
share.generateFacebookLink(url, { quote: 'Worth a read' });
share.generateLinkedInLink(url);
share.generateWhatsAppLink('Worth a read', url);
share.generateTelegramLink('Worth a read', url);
share.generateRedditLink('My post', url);
share.generatePinterestLink(url, { media: imageUrl, description: 'Worth a read' });
share.generateTumblrLink('My post', url, { caption: 'Worth a read' });
share.generateEmailLink('My post', url, { body: 'Thought of you' });
```

## What it handles for you

**Encoding.** Every value goes through `encodeURIComponent`, so a URL with query
parameters, or text with `&`, produces a working link.

**Empty values are dropped.** A missing `text` does not become `text=` in the URL.

**A missing url throws.** `TypeError` rather than a link that silently goes
nowhere, because a broken share button usually gets noticed by a user, not you.

**LinkedIn's current endpoint.** LinkedIn retired the `title` and `summary`
parameters on `shareArticle`; it reads the page's meta tags instead. This uses
`share-offsite`, which is what actually works today.

## Platforms

X, Twitter, Facebook, LinkedIn, WhatsApp, Telegram, Reddit, Pinterest, Tumblr, Email.

`generateTwitterLink` is kept for compatibility and points at `twitter.com`.
`generateXLink` points at `x.com`. Both work.

## Notes

Requires Node 18 or newer. CommonJS, and works from ESM via default import.

```js
import SocialShare from 'social-share-links-generator';
```

## License

[MIT](LICENSE) &copy; Tisankan Jeyakumar
