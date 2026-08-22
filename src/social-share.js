// Every platform below takes its parameters in a query string, so the whole
// library is URL building. encodeURIComponent is built into Node, which is why
// this package has no dependencies.

const BASE_URLS = {
  x: 'https://x.com/intent/tweet',
  twitter: 'https://twitter.com/intent/tweet',
  facebook: 'https://www.facebook.com/sharer/sharer.php',
  linkedin: 'https://www.linkedin.com/sharing/share-offsite/',
  whatsapp: 'https://api.whatsapp.com/send',
  telegram: 'https://t.me/share/url',
  reddit: 'https://www.reddit.com/submit',
  pinterest: 'https://pinterest.com/pin/create/button/',
  tumblr: 'https://www.tumblr.com/widgets/share/tool',
  email: 'mailto:',
};

function buildQuery(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    parts.push(`${key}=${encodeURIComponent(String(value))}`);
  }
  return parts.join('&');
}

function requireUrl(url) {
  if (typeof url !== 'string' || url.trim() === '') {
    throw new TypeError('A url is required and must be a non-empty string');
  }
  return url;
}

class SocialShare {
  /// Share on X, formerly Twitter.
  /// hashtags takes an array, via takes a username without the @.
  generateXLink(text, url, { hashtags, via } = {}) {
    requireUrl(url);
    const query = buildQuery({
      text,
      url,
      hashtags: Array.isArray(hashtags) ? hashtags.join(',') : hashtags,
      via,
    });
    return `${BASE_URLS.x}?${query}`;
  }

  /// Kept because it is the original name in this package. Points at
  /// twitter.com, which still redirects, while generateXLink uses x.com.
  generateTwitterLink(text, url, options = {}) {
    requireUrl(url);
    const query = buildQuery({
      text,
      url,
      hashtags: Array.isArray(options.hashtags)
        ? options.hashtags.join(',')
        : options.hashtags,
      via: options.via,
    });
    return `${BASE_URLS.twitter}?${query}`;
  }

  generateFacebookLink(url, { quote } = {}) {
    requireUrl(url);
    return `${BASE_URLS.facebook}?${buildQuery({ u: url, quote })}`;
  }

  /// LinkedIn retired the title and summary parameters on the old
  /// shareArticle endpoint, so they are read from the page's own meta tags now.
  /// Only the url is accepted here, which is what LinkedIn actually uses.
  generateLinkedInLink(url) {
    requireUrl(url);
    return `${BASE_URLS.linkedin}?${buildQuery({ url })}`;
  }

  generateWhatsAppLink(text, url) {
    requireUrl(url);
    const message = text ? `${text} ${url}` : url;
    return `${BASE_URLS.whatsapp}?${buildQuery({ text: message })}`;
  }

  generateTelegramLink(text, url) {
    requireUrl(url);
    return `${BASE_URLS.telegram}?${buildQuery({ url, text })}`;
  }

  generateRedditLink(title, url) {
    requireUrl(url);
    return `${BASE_URLS.reddit}?${buildQuery({ url, title })}`;
  }

  generatePinterestLink(url, { media, description } = {}) {
    requireUrl(url);
    return `${BASE_URLS.pinterest}?${buildQuery({ url, media, description })}`;
  }

  generateTumblrLink(title, url, { caption } = {}) {
    requireUrl(url);
    return `${BASE_URLS.tumblr}?${buildQuery({
      canonicalUrl: url,
      title,
      caption,
    })}`;
  }

  generateEmailLink(subject, url, { body, to } = {}) {
    requireUrl(url);
    const message = body ? `${body}\n\n${url}` : url;
    return `${BASE_URLS.email}${to || ''}?${buildQuery({
      subject,
      body: message,
    })}`;
  }

  /// Every platform in one call, so a share row does not need ten lines.
  /// Keys are platform names, values are ready to use urls.
  generateAll({ url, title, text, hashtags, via, media } = {}) {
    requireUrl(url);
    const caption = text || title;
    return {
      x: this.generateXLink(caption, url, { hashtags, via }),
      twitter: this.generateTwitterLink(caption, url, { hashtags, via }),
      facebook: this.generateFacebookLink(url, { quote: caption }),
      linkedin: this.generateLinkedInLink(url),
      whatsapp: this.generateWhatsAppLink(caption, url),
      telegram: this.generateTelegramLink(caption, url),
      reddit: this.generateRedditLink(title || caption, url),
      pinterest: this.generatePinterestLink(url, {
        media,
        description: caption,
      }),
      tumblr: this.generateTumblrLink(title || caption, url, { caption: text }),
      email: this.generateEmailLink(title || caption, url, { body: text }),
    };
  }

  /// The platform names generateAll returns, useful for building a share row.
  static get platforms() {
    return Object.keys(BASE_URLS);
  }
}

module.exports = SocialShare;
